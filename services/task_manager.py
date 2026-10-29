import uuid
import shutil
import asyncio
import logging
import httpx
from pathlib import Path
from typing import Dict, Optional, List, Any, Set, Tuple
from datetime import datetime
from config import DATA_ROOT
from database import get_connection
from models import TaskOut
from providers.manager import ProviderManager
from services.downloader import ImageDownloader
from services.image_processor import ImageProcessor
from services.storage_service import StorageService

logger = logging.getLogger("anime_gallery.services.task_manager")

class TaskManager:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(TaskManager, cls).__new__(cls)
            cls._instance._init()
        return cls._instance

    def _init(self):
        self.provider_manager = ProviderManager()
        self.active_tasks: Dict[str, asyncio.Task] = {}
        self.task_controls: Dict[str, str] = {}  # 'running', 'paused', 'cancelled'
        self.watchdog_task: Optional[asyncio.Task] = None
        self.recover_zombie_tasks()


    def recover_zombie_tasks(self):
        """
        Scans DB for any orphaned tasks that were in progress when service was restarted or crashed.
        Settles them gracefully:
        - If progress_current > 0: marks as 'completed', sets progress_total=progress_current, result_count=progress_current.
        - If progress_current == 0: marks as 'cancelled'.
        Updates character total_candidates and avatar_url accordingly.
        """
        conn = get_connection()
        try:
            rows = conn.execute("""
                SELECT id, character_id, character_name, rating, status, progress_current, progress_total, batch_number, user_id
                FROM tasks
                WHERE status IN ('queued', 'searching', 'downloading', 'processing')
            """).fetchall()

            for r in rows:
                tid = r["id"]
                char_id = r["character_id"]
                char_name = r["character_name"]
                curr = r["progress_current"] or 0
                batch_num = r["batch_number"] or 1

                if curr > 0:
                    fin_msg = f"⚡ 第 {batch_num} 批收集完成！共获取 {curr} 张高品质无损画作 (已自动去重)"
                    conn.execute("""
                        UPDATE tasks
                        SET status = 'completed',
                            progress_total = ?,
                            result_count = ?,
                            progress_message = ?,
                            updated_at = CURRENT_TIMESTAMP
                        WHERE id = ?
                    """, (curr, curr, fin_msg, tid))
                else:
                    conn.execute("""
                        UPDATE tasks
                        SET status = 'cancelled',
                            progress_message = '服务重启，未开始任务已自动取消',
                            updated_at = CURRENT_TIMESTAMP
                        WHERE id = ?
                    """, (tid,))

                if char_id:
                    conn.execute("""
                        UPDATE characters
                        SET total_candidates = (SELECT COUNT(*) FROM images WHERE character_id = ? AND status IN ('pending', 'saved')),
                            avatar_url = COALESCE(avatar_url, (SELECT thumbnail_path FROM images WHERE character_id = ? AND thumbnail_path IS NOT NULL ORDER BY id ASC LIMIT 1))
                        WHERE id = ?
                    """, (char_id, char_id, char_id))

                logger.info(f"Recovered zombie task {tid} ({char_name}): status set to {'completed' if curr > 0 else 'cancelled'} ({curr} images)")
        except Exception as e:
            logger.error(f"Error during recover_zombie_tasks: {e}", exc_info=True)
        finally:
            conn.close()

    def start_watchdog(self):
        """Starts the background watchdog loop if not already running."""
        if self.watchdog_task is None or self.watchdog_task.done():
            try:
                loop = asyncio.get_running_loop()
                self.watchdog_task = loop.create_task(self._watchdog_loop())
                logger.info("Task watchdog loop started.")
            except RuntimeError:
                pass

    async def _watchdog_loop(self):
        """
        Periodically checks for stale tasks in DB whose in-memory asyncio task has stopped or died.
        Settles them automatically to avoid tasks being stuck in 'downloading' forever.
        """
        while True:
            try:
                await asyncio.sleep(15)
                conn = get_connection()
                try:
                    rows = conn.execute("""
                        SELECT id, character_id, character_name, rating, status, progress_current, progress_total, batch_number, updated_at
                        FROM tasks
                        WHERE status IN ('searching', 'downloading', 'processing')
                    """).fetchall()

                    for r in rows:
                        tid = r["id"]
                        is_active_in_memory = (tid in self.active_tasks and not self.active_tasks[tid].done())
                        if not is_active_in_memory:
                            curr = r["progress_current"] or 0
                            batch_num = r["batch_number"] or 1
                            if curr > 0:
                                fin_msg = f"⚡ 第 {batch_num} 批收集完成！共获取 {curr} 张高品质无损画作 (已自动去重)"
                                conn.execute("""
                                    UPDATE tasks
                                    SET status = 'completed', progress_total = ?, result_count = ?, progress_message = ?, updated_at = CURRENT_TIMESTAMP
                                    WHERE id = ?
                                """, (curr, curr, fin_msg, tid))
                            else:
                                conn.execute("""
                                    UPDATE tasks
                                    SET status = 'failed', progress_message = '任务超时已终止', error_message = 'Task timeout / unhandled interruption', updated_at = CURRENT_TIMESTAMP
                                    WHERE id = ?
                                """, (tid,))
                            char_id = r["character_id"]
                            if char_id:
                                conn.execute("""
                                    UPDATE characters
                                    SET total_candidates = (SELECT COUNT(*) FROM images WHERE character_id = ? AND status IN ('pending', 'saved'))
                                    WHERE id = ?
                                """, (char_id, char_id))
                            logger.warning(f"Watchdog auto-recovered orphan task {tid} ({r['character_name']})")
                finally:
                    conn.close()
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Watchdog loop error: {e}")

    def graceful_shutdown(self):
        """Cancels all active tasks and settles their progress in DB upon server shutdown."""
        if self.watchdog_task and not self.watchdog_task.done():
            self.watchdog_task.cancel()

        for tid, t in list(self.active_tasks.items()):
            if not t.done():
                t.cancel()

        self.recover_zombie_tasks()

    def get_or_create_character(self, character_name: str, rating: str = "sfw", user_id: Optional[int] = 1) -> Tuple[int, int]:
        """Returns (character_id, current_page)."""
        clean_name = character_name.strip()
        slug = clean_name.replace(" ", "_").lower()
        conn = get_connection()
        try:
            row = conn.execute("SELECT id, current_page, current_page_sfw FROM characters WHERE name = ?", (clean_name,)).fetchone()
            if row:
                char_id = row["id"]
                conn.execute("UPDATE characters SET last_searched_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?", (char_id,))
            else:
                game = "other"
                aliases = None
                avatar_url = None
                try:
                    from services.character_catalog import CHARACTER_CATALOG
                    try:
                        from services.acg_characters_data import ACG_CHARACTERS_DATA
                        all_catalogs = CHARACTER_CATALOG + ACG_CHARACTERS_DATA
                    except Exception:
                        all_catalogs = CHARACTER_CATALOG
                    import json
                    for c in all_catalogs:
                        if c["name"] == clean_name or clean_name in c.get("aliases", []):
                            slug = c.get("slug") or slug
                            game = c.get("game", "other")
                            aliases = json.dumps(c.get("aliases", []), ensure_ascii=False)
                            avatar_url = c.get("avatar_url")
                            break
                except Exception:
                    pass
                cur = conn.execute(
                    "INSERT INTO characters (name, slug, game, aliases, avatar_url, current_page, current_page_sfw, last_searched_at) VALUES (?, ?, ?, ?, ?, 1, 1, CURRENT_TIMESTAMP)",
                    (clean_name, slug, game, aliases, avatar_url)
                )
                char_id = cur.lastrowid

            # Determine user-specific crawl page
            if user_id:
                prog_row = conn.execute(
                    "SELECT current_page_sfw FROM user_character_progress WHERE user_id = ? AND character_id = ?",
                    (user_id, char_id)
                ).fetchone()
                if prog_row:
                    current_page = prog_row["current_page_sfw"] or 1
                else:
                    conn.execute(
                        "INSERT INTO user_character_progress (user_id, character_id, current_page_sfw) VALUES (?, ?, 1)",
                        (user_id, char_id)
                    )
                    current_page = 1
            else:
                if row:
                    current_page = row["current_page_sfw"] or row["current_page"] or 1
                else:
                    current_page = 1

            return char_id, current_page
        finally:
            conn.close()

    def update_task_db(self, task_id: str, **kwargs):
        conn = get_connection()
        try:
            fields = []
            values = []
            for k, v in kwargs.items():
                fields.append(f"{k} = ?")
                values.append(v)
            fields.append("updated_at = CURRENT_TIMESTAMP")
            values.append(task_id)
            
            query = f"UPDATE tasks SET {', '.join(fields)} WHERE id = ?"
            conn.execute(query, tuple(values))
        finally:
            conn.close()

    def create_task(self, character_name: str, limit: int = 100, rating: str = "sfw", user_id: Optional[int] = 1) -> str:
        task_id = str(uuid.uuid4())[:8]
        clean_name = character_name.strip()
        char_id, current_page = self.get_or_create_character(clean_name, rating=rating, user_id=user_id)

        conn = get_connection()
        try:
            if user_id:
                max_batch_row = conn.execute("SELECT MAX(batch_number) FROM images WHERE character_id = ? AND user_id = ?", (char_id, user_id)).fetchone()
            else:
                max_batch_row = conn.execute("SELECT MAX(batch_number) FROM images WHERE character_id = ?", (char_id,)).fetchone()
            batch_num = (max_batch_row[0] or 0) + 1 if max_batch_row and max_batch_row[0] else 1

            conn.execute("""
                INSERT INTO tasks (id, character_name, character_id, user_id, rating, status, progress_current, progress_total, progress_message)
                VALUES (?, ?, ?, ?, ?, 'queued', 0, ?, ?)
            """, (task_id, clean_name, char_id, user_id, rating, limit, f"第 {batch_num} 批任务已进入队列"))
        finally:
            conn.close()

        self.task_controls[task_id] = "running"
        task = asyncio.create_task(self._run_task_pipeline(task_id, clean_name, char_id, limit, current_page, rating, batch_num, user_id))
        self.active_tasks[task_id] = task

        return task_id

    async def _run_task_pipeline(self, task_id: str, character_name: str, character_id: int, limit: int, start_page: int, rating: str = "sfw", batch_num: int = 1, user_id: Optional[int] = 1):
        rating_label = "全年龄" if rating == "sfw" else ("全年龄" if not rating else rating)
        logger.info(f"Starting pipeline for task {task_id} (user={user_id}) - Character: {character_name}, Batch #{batch_num}, Limit: {limit}, Start Page: {start_page}")
        self.update_task_db(task_id, status="searching", progress_message=f"正在按热度检索第 {batch_num} 批原画 (起始第 {start_page} 页)...")

        # 1. 磁盘空间熔断安全检测
        try:
            usage = shutil.disk_usage(DATA_ROOT)
            pct_used = (usage.used / usage.total) * 100
            conn = get_connection()
            thresh_row = conn.execute("SELECT value FROM settings WHERE key = 'max_disk_usage_percent'").fetchone()
            conn.close()
            max_thresh = float(thresh_row["value"]) if thresh_row else 85.0

            if pct_used >= max_thresh:
                err_msg = f"服务器磁盘使用率已达 {pct_used:.1f}% (警报阈值 {max_thresh}%)，请先清理临时图片！"
                logger.warning(f"Task {task_id} aborted: {err_msg}")
                self.update_task_db(
                    task_id,
                    status="failed",
                    error_message=err_msg,
                    progress_message="磁盘空间不足，已自动暂停新任务"
                )
                return
        except Exception as e:
            logger.warning(f"Disk check error: {e}")

        try:
            # 2. 加载全量历史哈希与图片链接（用于永久历史去重）
            conn = get_connection()
            rows = conn.execute("SELECT phash, source_url, source_id, filename FROM images WHERE character_id = ?", (character_id,)).fetchall()
            max_row = conn.execute("SELECT MAX(CAST(SUBSTR(filename, 1, INSTR(filename, '.') - 1) AS INTEGER)) as max_num, COUNT(*) as cnt FROM images WHERE character_id = ?", (character_id,)).fetchone()
            max_num = max_row["max_num"] if max_row and max_row["max_num"] else (max_row["cnt"] if max_row else 0)
            start_index = (max_num or 0) + 1
            conn.close()

            existing_hashes: Set[str] = set()
            existing_source_urls: Set[str] = set()
            for r in rows:
                if r["phash"]: existing_hashes.add(r["phash"])
                if r["source_url"]: existing_source_urls.add(r["source_url"].split("?")[0])

            downloaded_count = 0
            page = start_page
            max_pages_to_scan = start_page + 12
            db_lock = asyncio.Lock()

            # 并发控制：10 个高并发 Worker 同时极速下载
            CONCURRENCY_LIMIT = 10
            sem = asyncio.Semaphore(CONCURRENCY_LIMIT)
            limits = httpx.Limits(max_connections=35, max_keepalive_connections=25)

            async with httpx.AsyncClient(limits=limits, timeout=25.0) as client:
                while downloaded_count < limit and page <= max_pages_to_scan:
                    # 任务控制
                    ctrl = self.task_controls.get(task_id, "running")
                    if ctrl == "cancelled":
                        self.update_task_db(task_id, status="cancelled", progress_message="任务已由用户取消")
                        return

                    self.update_task_db(
                        task_id,
                        status="searching",
                        progress_message=f"正在检索第 {page} 页【{rating_label}】插画 (已收集 {downloaded_count}/{limit} 张)..."
                    )

                    # 多源并发检索
                    page_candidates = await self.provider_manager.search_all(
                        character_name,
                        limit=limit,
                        page=page,
                        sort_by_popularity=True,
                        rating=rating
                    )

                    if not page_candidates:
                        logger.info(f"No candidates found on page {page} for '{character_name}' ({rating_label}).")
                        break

                    # 过滤已下载过的 URL
                    filtered_candidates = []
                    for cand in page_candidates:
                        norm_url = cand.source_url.split("?")[0] if cand.source_url else ""
                        if not norm_url or norm_url not in existing_source_urls:
                            filtered_candidates.append(cand)

                    if not filtered_candidates:
                        page += 1
                        continue

                    # 定义单个 Worker 的极速下载与去重任务
                    async def fetch_and_save_worker(cand, current_idx):
                        nonlocal downloaded_count
                        if downloaded_count >= limit or self.task_controls.get(task_id) == "cancelled":
                            return

                        async with sem:
                            result = await ImageDownloader.download_and_process_candidate(
                                candidate=cand,
                                character_name=character_name,
                                index_num=current_idx,
                                client=client
                            )

                            if not result:
                                return

                            phash = result.get("phash")
                            norm_source_url = cand.source_url.split("?")[0] if cand.source_url else ""

                            # 线程安全入库与哈希碰撞检测
                            async with db_lock:
                                if downloaded_count >= limit:
                                    # Clean up extra downloaded file
                                    try: Path(result["temp_path"]).unlink(missing_ok=True)
                                    except Exception: pass
                                    try: Path(result["thumbnail_path"]).unlink(missing_ok=True)
                                    except Exception: pass
                                    return

                                # 比对感知哈希汉明距离
                                is_dup = False
                                if phash:
                                    if phash in existing_hashes:
                                        is_dup = True
                                    else:
                                        for eh in existing_hashes:
                                            if ImageProcessor.is_duplicate(phash, eh):
                                                is_dup = True
                                                break

                                if is_dup:
                                    try: Path(result["temp_path"]).unlink(missing_ok=True)
                                    except Exception: pass
                                    try: Path(result["thumbnail_path"]).unlink(missing_ok=True)
                                    except Exception: pass
                                    return

                                # 写入数据库 (包含 rating 属性)
                                img_rating = cand.rating or rating
                                conn = get_connection()
                                try:
                                    conn.execute("""
                                        INSERT INTO images (
                                            character_id, filename, temp_path, thumbnail_path, 
                                            original_source, source_url, source_id, author_name, 
                                            author_url, title, copyright_info, width, height, 
                                            file_size, phash, dhash, ahash, status, rating, batch_number, task_id, google_sync_status, user_id
                                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, 'not_synced', ?)
                                    """, (
                                        character_id, result["filename"], result["temp_path"], result["thumbnail_path"],
                                        result["original_source"], result["source_url"], result["source_id"], result["author_name"],
                                        result["author_url"], result["title"], result["copyright_info"], result["width"], result["height"],
                                        result["file_size"], result["phash"], result["dhash"], result["ahash"], img_rating, batch_num, task_id, user_id
                                    ))
                                finally:
                                    conn.close()

                                if phash: existing_hashes.add(phash)
                                if norm_source_url: existing_source_urls.add(norm_source_url)
                                downloaded_count += 1

                                self.update_task_db(
                                    task_id,
                                    status="downloading",
                                    progress_current=downloaded_count,
                                    progress_total=limit,
                                    progress_message=f"⚡ 极速并发下载中 ({downloaded_count}/{limit}) · 第 {batch_num} 批【{rating_label}】原画入库"
                                )

                                # 达到目标数量时，立即取消本批次所有仍在等待或下载的多余 Worker，避免等待耗时
                                if downloaded_count >= limit:
                                    for bt in batch_tasks:
                                        if not bt.done():
                                            bt.cancel()

                    # 批量分发并发 Worker
                    batch_tasks = []
                    for c_idx, cand in enumerate(filtered_candidates):
                        if downloaded_count >= limit:
                            break
                        idx_num = start_index + downloaded_count + len(batch_tasks)
                        t = asyncio.create_task(fetch_and_save_worker(cand, idx_num))
                        batch_tasks.append(t)

                    # 并发执行本页所有下载，捕获取消异常以即时返回
                    if batch_tasks:
                        await asyncio.gather(*batch_tasks, return_exceptions=True)
                    page += 1

                    if downloaded_count >= limit:
                        break

            # 4. 更新角色页码与独立用户进度
            conn = get_connection()
            try:
                if user_id:
                    conn.execute("""
                        INSERT INTO user_character_progress (user_id, character_id, current_page_sfw, updated_at)
                        VALUES (?, ?, ?, CURRENT_TIMESTAMP)
                        ON CONFLICT(user_id, character_id) DO UPDATE SET
                            current_page_sfw = excluded.current_page_sfw,
                            updated_at = CURRENT_TIMESTAMP
                    """, (user_id, character_id, page))

                conn.execute("""
                    UPDATE characters 
                    SET current_page = ?,
                        total_candidates = (SELECT COUNT(*) FROM images WHERE character_id = ? AND status IN ('pending', 'saved')),
                        avatar_url = COALESCE(avatar_url, (SELECT thumbnail_path FROM images WHERE character_id = ? AND thumbnail_path IS NOT NULL ORDER BY id ASC LIMIT 1))
                    WHERE id = ?
                """, (page, character_id, character_id, character_id))
            finally:
                conn.close()

            # 5. 完成汇报
            conn = get_connection()
            try:
                char_row = conn.execute("SELECT total_candidates FROM characters WHERE id = ?", (character_id,)).fetchone()
                total_in_lib = char_row["total_candidates"] if char_row else 0
            finally:
                conn.close()

            if downloaded_count > 0:
                fin_msg = f"⚡ 第 {batch_num} 批收集完成！共获取 {downloaded_count} 张高品质无损画作 (已自动去重)"
                fin_status = "completed"
                fin_total = downloaded_count
                fin_curr = downloaded_count
            elif total_in_lib > 0:
                fin_msg = f"✨ 该角色高品质画作已全量收录（库中已有 {total_in_lib} 张，已自动跳过重复图片）"
                fin_status = "completed"
                fin_total = total_in_lib
                fin_curr = total_in_lib
            else:
                fin_msg = "全网暂未检索到该角色的可用高清画作（请检查角色名称拼写）"
                fin_status = "empty"
                fin_total = 0
                fin_curr = 0

            self.update_task_db(
                task_id, 
                status=fin_status, 
                progress_current=fin_curr, 
                progress_total=fin_total,
                result_count=downloaded_count,
                progress_message=fin_msg
            )
            logger.info(f"Task {task_id} completed. Downloaded {downloaded_count} {rating_label} images for {character_name}. Total in lib: {total_in_lib}.")

        except Exception as e:
            logger.error(f"Task {task_id} encountered exception: {e}", exc_info=True)
            self.update_task_db(task_id, status="failed", error_message=str(e), progress_message=f"任务异常: {e}")
        finally:
            self.active_tasks.pop(task_id, None)

    def pause_task(self, task_id: str) -> bool:
        if task_id in self.task_controls:
            self.task_controls[task_id] = "paused"
            self.update_task_db(task_id, status="paused")
            return True
        return False

    def resume_task(self, task_id: str) -> bool:
        if task_id in self.task_controls:
            self.task_controls[task_id] = "running"
            self.update_task_db(task_id, status="downloading")
            return True
        return False

    def cancel_task(self, task_id: str) -> bool:
        if task_id in self.task_controls:
            self.task_controls[task_id] = "cancelled"
            self.update_task_db(task_id, status="cancelled", progress_message="任务已取消")
            if task_id in self.active_tasks:
                self.active_tasks[task_id].cancel()
            return True
        return False

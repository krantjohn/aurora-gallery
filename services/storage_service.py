import os
import shutil
import logging
from pathlib import Path
from typing import Optional, Dict, Any, List
from config import DATA_ROOT, TEMP_DIR, FAVORITES_DIR, CACHE_DIR
from database import get_connection

logger = logging.getLogger("anime_gallery.storage")

class StorageService:
    @staticmethod
    def get_character_temp_dir(character_name: str) -> Path:
        p = TEMP_DIR / character_name.strip()
        p.mkdir(parents=True, exist_ok=True)
        return p

    @staticmethod
    def get_character_favorites_dir(character_name: str) -> Path:
        p = FAVORITES_DIR / character_name.strip()
        p.mkdir(parents=True, exist_ok=True)
        return p

    @staticmethod
    def get_character_cache_dir(character_name: str) -> Path:
        p = CACHE_DIR / character_name.strip()
        p.mkdir(parents=True, exist_ok=True)
        return p

    @staticmethod
    def save_favorite_image(image_id: int, user_id: Optional[int] = 1) -> bool:
        """
        Copies candidate image from temp/ to favorites/ and records favorite in user_favorites.
        Guarantees physical file deduplication across multiple users.
        """
        conn = get_connection()
        img = conn.execute("""
            SELECT i.*, c.name as character_name 
            FROM images i 
            JOIN characters c ON i.character_id = c.id 
            WHERE i.id = ?
        """, (image_id,)).fetchone()

        if not img:
            conn.close()
            return False

        char_name = img["character_name"]
        filename = img["filename"]
        temp_file = Path(img["temp_path"]) if img["temp_path"] else TEMP_DIR / char_name / filename
        fav_dir = StorageService.get_character_favorites_dir(char_name)
        fav_file = fav_dir / filename

        # Copy file to favorites if not already present
        if temp_file.exists() and not fav_file.exists():
            shutil.copy2(str(temp_file), str(fav_file))

        # Update DB record for image
        conn.execute("""
            UPDATE images 
            SET status = 'saved', favorites_path = ?, saved_time = CURRENT_TIMESTAMP 
            WHERE id = ?
        """, (str(fav_file), image_id))

        # Record user-level favorite in user_favorites
        if user_id:
            conn.execute("""
                INSERT OR IGNORE INTO user_favorites (user_id, image_id)
                VALUES (?, ?)
            """, (user_id, image_id))

        # Update character total favorites
        conn.execute("""
            UPDATE characters 
            SET total_favorites = (SELECT COUNT(DISTINCT image_id) FROM user_favorites uf JOIN images i ON uf.image_id = i.id WHERE i.character_id = ?)
            WHERE id = ?
        """, (img["character_id"], img["character_id"]))

        conn.commit()
        conn.close()

        # Invalidate cached favorites zip
        cached_zip = CACHE_DIR / "anime_favorites_backup.zip"
        if cached_zip.exists():
            try: cached_zip.unlink()
            except Exception: pass

        logger.info(f"Image {image_id} ({filename}) favorited for user {user_id}")
        return True

    @staticmethod
    def remove_from_favorites(image_id: int, user_id: Optional[int] = None, remove_file: bool = True) -> bool:
        """
        Removes image from a specific user's favorites.
        If NO other users have favorited this image, physically unlinks the favorite file to reclaim disk space.
        """
        conn = get_connection()
        img = conn.execute("SELECT * FROM images WHERE id = ?", (image_id,)).fetchone()
        if not img:
            conn.close()
            return False

        # 1. Remove user association if user_id specified
        if user_id:
            conn.execute("DELETE FROM user_favorites WHERE user_id = ? AND image_id = ?", (user_id, image_id))
        else:
            conn.execute("DELETE FROM user_favorites WHERE image_id = ?", (image_id,))

        # 2. Check if any remaining user has this image favorited
        rem_count = conn.execute("SELECT COUNT(*) FROM user_favorites WHERE image_id = ?", (image_id,)).fetchone()[0]

        if rem_count == 0:
            # Reclaim disk space
            if img["favorites_path"]:
                fav_path = Path(img["favorites_path"])
                if fav_path.exists() and remove_file:
                    try:
                        fav_path.unlink()
                    except Exception as e:
                        logger.warning(f"Error removing favorite file {fav_path}: {e}")

            temp_exists = img["temp_path"] and Path(img["temp_path"]).exists()
            new_status = "pending" if temp_exists else "deleted"

            conn.execute("""
                UPDATE images 
                SET status = ?, favorites_path = NULL 
                WHERE id = ?
            """, (new_status, image_id))

        conn.execute("""
            UPDATE characters 
            SET total_favorites = (SELECT COUNT(DISTINCT image_id) FROM user_favorites uf JOIN images i ON uf.image_id = i.id WHERE i.character_id = ?)
            WHERE id = ?
        """, (img["character_id"], img["character_id"]))

        conn.commit()
        conn.close()

        # Invalidate cached favorites zip
        cached_zip = CACHE_DIR / "anime_favorites_backup.zip"
        if cached_zip.exists():
            try: cached_zip.unlink()
            except Exception: pass

        return True

    remove_favorite_image = remove_from_favorites

    @staticmethod
    def clear_all_favorites(user_id: Optional[int] = None, character_name: Optional[str] = None) -> int:
        """
        Clears favorites for the current user (or for a specific character):
        - Removes entries from user_favorites
        - If no other user favors the image, unlinks files from disk
        """
        conn = get_connection()
        query = """
            SELECT uf.image_id, i.favorites_path, i.temp_path, i.character_id
            FROM user_favorites uf
            JOIN images i ON uf.image_id = i.id
            JOIN characters c ON i.character_id = c.id
            WHERE 1=1
        """
        params = []
        if user_id:
            query += " AND uf.user_id = ?"
            params.append(user_id)
        if character_name:
            query += " AND (c.name = ? OR c.slug = ?)"
            params.extend([character_name.strip(), character_name.strip()])

        fav_rows = conn.execute(query, params).fetchall()
        cleared_count = len(fav_rows)

        for row in fav_rows:
            img_id = row["image_id"]
            if user_id:
                conn.execute("DELETE FROM user_favorites WHERE user_id = ? AND image_id = ?", (user_id, img_id))
            else:
                conn.execute("DELETE FROM user_favorites WHERE image_id = ?", (img_id,))

            # Check remaining
            rem = conn.execute("SELECT COUNT(*) FROM user_favorites WHERE image_id = ?", (img_id,)).fetchone()[0]
            if rem == 0:
                if row["favorites_path"]:
                    try:
                        fav_p = Path(row["favorites_path"])
                        if fav_p.exists():
                            fav_p.unlink()
                    except Exception:
                        pass
                temp_exists = row["temp_path"] and Path(row["temp_path"]).exists()
                conn.execute("UPDATE images SET status = ?, favorites_path = NULL WHERE id = ?", ("pending" if temp_exists else "deleted", img_id))

        conn.execute("""
            UPDATE characters 
            SET total_favorites = (SELECT COUNT(DISTINCT image_id) FROM user_favorites uf JOIN images i ON uf.image_id = i.id WHERE i.character_id = characters.id)
        """)
        conn.commit()
        conn.close()

        # Clean empty folders in FAVORITES_DIR
        if FAVORITES_DIR.exists():
            for sub in list(FAVORITES_DIR.iterdir()):
                if sub.is_dir():
                    try:
                        if not any(sub.iterdir()):
                            sub.rmdir()
                    except Exception:
                        pass

        # Invalidate cached favorites zip
        cached_zip = CACHE_DIR / "anime_favorites_backup.zip"
        if cached_zip.exists():
            try: cached_zip.unlink()
            except Exception: pass

        return cleared_count

    @staticmethod
    def delete_single_image(image_id: int) -> bool:
        conn = get_connection()
        img = conn.execute("SELECT * FROM images WHERE id = ?", (image_id,)).fetchone()
        if not img:
            conn.close()
            return False

        # Remove from user_favorites
        conn.execute("DELETE FROM user_favorites WHERE image_id = ?", (image_id,))

        for path_key in ["favorites_path", "temp_path", "thumbnail_path"]:
            if img[path_key]:
                try:
                    p = Path(img[path_key])
                    if p.exists(): p.unlink()
                except Exception as e:
                    logger.warning(f"Error unlinking {img[path_key]}: {e}")

        conn.execute("DELETE FROM images WHERE id = ?", (image_id,))
        conn.execute("""
            UPDATE characters 
            SET total_candidates = (SELECT COUNT(*) FROM images WHERE character_id = ? AND status IN ('pending', 'saved')),
                total_favorites = (SELECT COUNT(DISTINCT image_id) FROM user_favorites uf JOIN images i ON uf.image_id = i.id WHERE i.character_id = ?)
            WHERE id = ?
        """, (img["character_id"], img["character_id"], img["character_id"]))
        conn.commit()
        conn.close()
        return True

    @staticmethod
    def purge_character_temp_and_cache(character_name: str) -> Dict[str, Any]:
        """
        Physically deletes all candidate temp files and thumbnail cache files for a character,
        WITHOUT affecting any favorited master files in favorites/.
        """
        char_clean = character_name.strip()
        temp_dir = StorageService.get_character_temp_dir(char_clean)
        cache_dir = StorageService.get_character_cache_dir(char_clean)
        fav_dir = StorageService.get_character_favorites_dir(char_clean)

        conn = get_connection()
        fav_rows = conn.execute("""
            SELECT filename FROM images i 
            JOIN characters c ON i.character_id = c.id 
            WHERE c.name = ? AND (i.status = 'saved' OR i.favorites_path IS NOT NULL)
        """, (char_clean,)).fetchall()
        fav_filenames = {r["filename"] for r in fav_rows}

        cleaned_temp_files = 0
        cleaned_cache_files = 0

        if temp_dir.exists():
            for f in list(temp_dir.glob("*")):
                if f.is_file():
                    try:
                        f.unlink()
                        cleaned_temp_files += 1
                    except Exception as e:
                        logger.warning(f"Failed to unlink temp file {f}: {e}")

        if cache_dir.exists():
            for f in list(cache_dir.glob("*")):
                if f.is_file():
                    stem = f.stem.replace("thumb_", "")
                    if not any(stem in fn for fn in fav_filenames):
                        try:
                            f.unlink()
                            cleaned_cache_files += 1
                        except Exception as e:
                            logger.warning(f"Failed to unlink cache file {f}: {e}")

        char_row = conn.execute("SELECT id FROM characters WHERE name = ?", (char_clean,)).fetchone()
        if char_row:
            char_id = char_row["id"]
            conn.execute("""
                UPDATE images 
                SET status = 'cleaned', temp_path = NULL 
                WHERE character_id = ? AND status != 'saved'
            """, (char_id,))
            conn.execute("""
                UPDATE characters 
                SET total_candidates = (SELECT COUNT(*) FROM images WHERE character_id = ? AND status IN ('pending', 'saved'))
                WHERE id = ?
            """, (char_id, char_id))
            conn.commit()

        conn.close()

        return {
            "status": "success",
            "character_name": char_clean,
            "cleaned_temp_count": cleaned_temp_files,
            "cleaned_cache_count": cleaned_cache_files,
            "preserved_favorites_count": len(fav_filenames)
        }

    clean_character_temp = purge_character_temp_and_cache

    @staticmethod
    def cleanup_character_space(character_id: int, user_id: Optional[int] = None, delete_favorites: bool = False, is_admin: bool = False) -> Dict[str, Any]:
        conn = get_connection()
        char = conn.execute("SELECT * FROM characters WHERE id = ?", (character_id,)).fetchone()
        if not char:
            conn.close()
            return {"status": "error", "message": "Character not found"}

        char_name = char["name"]
        temp_dir = TEMP_DIR / char_name
        cache_dir = CACHE_DIR / char_name
        fav_dir = FAVORITES_DIR / char_name

        if user_id:
            # User-specific character space cleanup
            user_cands = conn.execute("""
                SELECT id, filename, temp_path, thumbnail_path 
                FROM images 
                WHERE character_id = ? AND user_id = ? AND status != 'saved' AND favorites_path IS NULL
            """, (character_id, user_id)).fetchall()

            for img in user_cands:
                for p_key in ["temp_path", "thumbnail_path"]:
                    if img[p_key]:
                        try:
                            p = Path(img[p_key])
                            if p.exists(): p.unlink()
                        except Exception as e:
                            logger.warning(f"Error unlinking {img[p_key]}: {e}")
                conn.execute("DELETE FROM images WHERE id = ?", (img["id"],))

            if delete_favorites:
                user_favs = conn.execute("""
                    SELECT image_id FROM user_favorites uf
                    JOIN images i ON uf.image_id = i.id
                    WHERE i.character_id = ? AND uf.user_id = ?
                """, (character_id, user_id)).fetchall()
                for uf in user_favs:
                    StorageService.remove_from_favorites(uf["image_id"], user_id=user_id)

            conn.execute("DELETE FROM user_character_progress WHERE user_id = ? AND character_id = ?", (user_id, character_id))
            conn.execute("DELETE FROM tasks WHERE character_id = ? AND user_id = ?", (character_id, user_id))

            rem_img_cnt = conn.execute("SELECT COUNT(*) FROM images WHERE character_id = ?", (character_id,)).fetchone()[0]
            rem_fav_cnt = conn.execute("SELECT COUNT(DISTINCT image_id) FROM user_favorites uf JOIN images i ON uf.image_id = i.id WHERE i.character_id = ?", (character_id,)).fetchone()[0]

            if rem_img_cnt == 0 and rem_fav_cnt == 0:
                if temp_dir.exists():
                    try: shutil.rmtree(temp_dir)
                    except Exception: pass
                if cache_dir.exists():
                    try: shutil.rmtree(cache_dir)
                    except Exception: pass
                if fav_dir.exists():
                    try: shutil.rmtree(fav_dir)
                    except Exception: pass
                conn.execute("DELETE FROM characters WHERE id = ?", (character_id,))
            else:
                conn.execute("""
                    UPDATE characters 
                    SET total_candidates = (SELECT COUNT(*) FROM images WHERE character_id = ? AND status IN ('pending', 'saved')),
                        total_favorites = (SELECT COUNT(DISTINCT image_id) FROM user_favorites uf JOIN images i ON uf.image_id = i.id WHERE i.character_id = ?)
                    WHERE id = ?
                """, (character_id, character_id, character_id))

            conn.commit()
            conn.close()

            msg = f"已释放角色【{char_name}】的临时候选空间！" if not delete_favorites else f"已清理角色【{char_name}】的个人数据。"
            return {
                "status": "success",
                "character_name": char_name,
                "delete_favorites": delete_favorites,
                "message": msg
            }

        if temp_dir.exists():
            try: shutil.rmtree(temp_dir)
            except Exception as e: logger.warning(f"Error removing temp dir {temp_dir}: {e}")

        if delete_favorites and fav_dir.exists():
            try: shutil.rmtree(fav_dir)
            except Exception as e: logger.warning(f"Error removing fav dir {fav_dir}: {e}")

        fav_rows = conn.execute("SELECT filename, thumbnail_path FROM images WHERE character_id = ? AND (status = 'saved' OR favorites_path IS NOT NULL)", (character_id,)).fetchall()
        fav_filenames = {r["filename"] for r in fav_rows}

        if cache_dir.exists():
            if delete_favorites or not fav_filenames:
                try: shutil.rmtree(cache_dir)
                except Exception as e: logger.warning(f"Error removing cache dir {cache_dir}: {e}")
            else:
                for f in cache_dir.iterdir():
                    if f.is_file():
                        stem = f.stem.replace("thumb_", "")
                        if not any(stem in fn for fn in fav_filenames):
                            try: f.unlink()
                            except Exception: pass

        if delete_favorites:
            conn.execute("DELETE FROM user_favorites WHERE image_id IN (SELECT id FROM images WHERE character_id = ?)", (character_id,))
            conn.execute("DELETE FROM images WHERE character_id = ?", (character_id,))
            conn.execute("DELETE FROM tasks WHERE character_id = ?", (character_id,))
            conn.execute("DELETE FROM characters WHERE id = ?", (character_id,))
        else:
            conn.execute("DELETE FROM images WHERE character_id = ? AND status != 'saved' AND favorites_path IS NULL", (character_id,))
            conn.execute("DELETE FROM tasks WHERE character_id = ?", (character_id,))
            fav_count = len(fav_rows)
            if fav_count == 0:
                conn.execute("DELETE FROM characters WHERE id = ?", (character_id,))
            else:
                conn.execute("""
                    UPDATE characters 
                    SET total_candidates = 0,
                        total_favorites = ?,
                        avatar_url = (SELECT thumbnail_path FROM images WHERE character_id = ? AND (status = 'saved' OR favorites_path IS NOT NULL) LIMIT 1)
                    WHERE id = ?
                """, (fav_count, character_id, character_id))

        conn.commit()
        conn.close()

        msg = f"已释放角色【{char_name}】的临时候选空间！收藏夹中的 {len(fav_rows)} 张原画已完整保留。" if not delete_favorites else f"已彻底删除角色【{char_name}】全部数据。"
        return {
            "status": "success",
            "character_name": char_name,
            "delete_favorites": delete_favorites,
            "remaining_favorites": len(fav_rows) if not delete_favorites else 0,
            "message": msg
        }

    @staticmethod
    def export_favorites_zip(target_zip_path: Path, force_rebuild: bool = False, user_id: Optional[int] = None) -> Path:
        import zipfile
        import tempfile

        target_zip_path.parent.mkdir(parents=True, exist_ok=True)
        fav_files = []
        latest_fav_mtime = 0

        conn = get_connection()
        if user_id:
            rows = conn.execute("""
                SELECT i.favorites_path, c.name as character_name, i.filename
                FROM user_favorites uf
                JOIN images i ON uf.image_id = i.id
                JOIN characters c ON i.character_id = c.id
                WHERE uf.user_id = ? AND i.favorites_path IS NOT NULL
            """, (user_id,)).fetchall()
            conn.close()

            for r in rows:
                full_path = Path(r["favorites_path"])
                if full_path.is_file():
                    arc_name = Path(r["character_name"]) / r["filename"]
                    fav_files.append((full_path, arc_name))
                    try:
                        mtime = full_path.stat().st_mtime
                        if mtime > latest_fav_mtime:
                            latest_fav_mtime = mtime
                    except Exception:
                        pass
        else:
            conn.close()
            if FAVORITES_DIR.exists():
                for root, _, files in os.walk(FAVORITES_DIR):
                    for file in files:
                        full_path = Path(root) / file
                        if full_path.is_file():
                            rel_path = full_path.relative_to(FAVORITES_DIR)
                            fav_files.append((full_path, rel_path))
                            try:
                                mtime = full_path.stat().st_mtime
                                if mtime > latest_fav_mtime:
                                    latest_fav_mtime = mtime
                            except Exception:
                                pass

        if not force_rebuild and target_zip_path.exists() and not user_id:
            try:
                zip_stat = target_zip_path.stat()
                if zip_stat.st_mtime >= latest_fav_mtime and zip_stat.st_size > 0:
                    return target_zip_path
            except Exception:
                pass

        tmp_fd, tmp_path_str = tempfile.mkstemp(dir=str(target_zip_path.parent), prefix="fav_zip_", suffix=".tmp")
        os.close(tmp_fd)
        tmp_path = Path(tmp_path_str)

        try:
            with zipfile.ZipFile(tmp_path, 'w', zipfile.ZIP_STORED) as zipf:
                for full_path, arc_name in fav_files:
                    zipf.write(full_path, arcname=str(arc_name))
            os.replace(tmp_path, target_zip_path)
        except Exception as e:
            if tmp_path.exists():
                try: tmp_path.unlink()
                except Exception: pass
            raise e

        return target_zip_path

    @staticmethod
    def get_storage_stats(user_id: Optional[int] = None) -> Dict[str, Any]:
        def get_dir_size(path: Path) -> int:
            total = 0
            if path.exists():
                for entry in path.rglob('*'):
                    if entry.is_file():
                        total += entry.stat().st_size
            return total

        total_disk, used_disk, free_disk = shutil.disk_usage(str(DATA_ROOT))
        temp_size = get_dir_size(TEMP_DIR)
        fav_size = get_dir_size(FAVORITES_DIR)
        cache_size = get_dir_size(CACHE_DIR)

        conn = get_connection()
        if user_id:
            cand_count = conn.execute("SELECT COUNT(*) FROM images WHERE user_id = ? AND status IN ('pending', 'saved')", (user_id,)).fetchone()[0]
            fav_count = conn.execute("SELECT COUNT(DISTINCT image_id) FROM user_favorites WHERE user_id = ?", (user_id,)).fetchone()[0]
            char_count = conn.execute("""
                SELECT COUNT(DISTINCT c.id) FROM characters c
                WHERE (SELECT COUNT(*) FROM images WHERE character_id = c.id AND user_id = ? AND status IN ('pending', 'saved')) > 0
                   OR (SELECT COUNT(*) FROM user_favorites uf JOIN images i ON uf.image_id = i.id WHERE i.character_id = c.id AND uf.user_id = ?) > 0
            """, (user_id, user_id)).fetchone()[0]
        else:
            cand_count = conn.execute("SELECT COUNT(*) FROM images WHERE status IN ('pending', 'saved')").fetchone()[0]
            fav_count = conn.execute("SELECT COUNT(DISTINCT image_id) FROM user_favorites").fetchone()[0]
            char_count = conn.execute("SELECT COUNT(*) FROM characters").fetchone()[0]
        conn.close()

        return {
            "disk": {
                "total_bytes": total_disk,
                "used_bytes": used_disk,
                "free_bytes": free_disk,
                "used_percentage": round((used_disk / total_disk) * 100, 1)
            },
            "gallery_folders": {
                "temp_bytes": temp_size,
                "favorites_bytes": fav_size,
                "cache_bytes": cache_size,
                "total_gallery_bytes": temp_size + fav_size + cache_size
            },
            "counts": {
                "characters": char_count,
                "candidates": cand_count,
                "favorites": fav_count
            }
        }

    @staticmethod
    def purge_all_temp_and_cache(user_id: Optional[int] = None) -> Dict[str, Any]:
        """
        Safely deletes all candidate temp files and unreferenced cache files,
        STRICTLY preserving all favorited master files in favorites/.
        """
        conn = get_connection()
        cleaned_temp_files = 0
        cleaned_cache_files = 0

        # All favorited filenames across all users to guarantee preservation
        fav_rows = conn.execute("""
            SELECT DISTINCT filename FROM images 
            WHERE status = 'saved' OR favorites_path IS NOT NULL
        """).fetchall()
        fav_filenames = {r["filename"] for r in fav_rows}

        if user_id:
            # Clean candidate images strictly for this specific user
            cand_rows = conn.execute("""
                SELECT id, temp_path, thumbnail_path, filename FROM images
                WHERE user_id = ? AND status != 'saved' AND favorites_path IS NULL
            """, (user_id,)).fetchall()

            for img in cand_rows:
                # 1. Safely unlink temp candidate file only if not favorited and not used by other users
                if img["temp_path"]:
                    tp = img["temp_path"]
                    if img["filename"] not in fav_filenames:
                        other_ref = conn.execute("""
                            SELECT COUNT(*) FROM images 
                            WHERE temp_path = ? AND user_id != ? AND status != 'cleaned'
                        """, (tp, user_id)).fetchone()[0]
                        if other_ref == 0:
                            try:
                                p = Path(tp)
                                if p.exists() and p.is_file():
                                    p.unlink()
                                    cleaned_temp_files += 1
                            except Exception as e:
                                logger.warning(f"Failed to unlink temp file {tp}: {e}")

                # 2. Safely unlink thumbnail file only if not referenced by other users
                if img["thumbnail_path"]:
                    thp = img["thumbnail_path"]
                    other_th_ref = conn.execute("""
                        SELECT COUNT(*) FROM images 
                        WHERE thumbnail_path = ? AND user_id != ? AND status != 'cleaned'
                    """, (thp, user_id)).fetchone()[0]
                    if other_th_ref == 0:
                        try:
                            p = Path(thp)
                            if p.exists() and p.is_file():
                                p.unlink()
                                cleaned_cache_files += 1
                        except Exception as e:
                            logger.warning(f"Failed to unlink cache file {thp}: {e}")

            conn.execute("""
                UPDATE images
                SET status = 'cleaned', temp_path = NULL
                WHERE user_id = ? AND status != 'saved' AND favorites_path IS NULL
            """, (user_id,))
        else:
            # Global cleanup: clean all non-favorited candidate files in temp
            if TEMP_DIR.exists():
                for f in list(TEMP_DIR.rglob("*")):
                    if f.is_file():
                        try:
                            f.unlink()
                            cleaned_temp_files += 1
                        except Exception as e:
                            logger.warning(f"Failed to unlink temp file {f}: {e}")

            if CACHE_DIR.exists():
                for f in list(CACHE_DIR.rglob("*")):
                    if f.is_file() and not f.name.endswith(".zip"):
                        stem = f.stem.replace("thumb_", "")
                        if not any(stem in fn for fn in fav_filenames):
                            try:
                                f.unlink()
                                cleaned_cache_files += 1
                            except Exception as e:
                                logger.warning(f"Failed to unlink cache file {f}: {e}")

            conn.execute("""
                UPDATE images
                SET status = 'cleaned', temp_path = NULL
                WHERE status != 'saved' AND favorites_path IS NULL
            """)

        conn.execute("""
            UPDATE characters 
            SET total_candidates = (SELECT COUNT(*) FROM images WHERE character_id = characters.id AND status IN ('pending', 'saved'))
        """)
        conn.commit()
        conn.close()

        return {
            "status": "success",
            "cleaned_temp_count": cleaned_temp_files,
            "cleaned_cache_count": cleaned_cache_files,
            "preserved_favorites_count": len(fav_filenames)
        }

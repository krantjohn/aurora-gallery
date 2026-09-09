import sqlite3
import secrets
import logging
from pathlib import Path
from config import DB_PATH

logger = logging.getLogger("anime_gallery.db")

def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH), timeout=60.0, isolation_level=None)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA busy_timeout = 60000")
    conn.execute("PRAGMA foreign_keys = ON")
    conn.execute("PRAGMA synchronous = NORMAL")
    conn.execute("PRAGMA cache_size = -64000")
    conn.execute("PRAGMA mmap_size = 268435456")
    conn.execute("PRAGMA temp_store = MEMORY")
    return conn

def init_db():
    conn = get_connection()
    conn.execute("PRAGMA journal_mode = WAL")
    cursor = conn.cursor()

    # 1. 角色主表 (Characters Table)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS characters (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        avatar_url TEXT,
        current_page INTEGER DEFAULT 1,
        current_page_sfw INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_searched_at TIMESTAMP,
        total_candidates INTEGER DEFAULT 0,
        total_favorites INTEGER DEFAULT 0
    )
    """)

    try:
        cursor.execute("ALTER TABLE characters ADD COLUMN current_page INTEGER DEFAULT 1")
    except sqlite3.OperationalError: pass
    try:
        cursor.execute("ALTER TABLE characters ADD COLUMN current_page_sfw INTEGER DEFAULT 1")
    except sqlite3.OperationalError: pass
    try:
        cursor.execute("ALTER TABLE characters ADD COLUMN game TEXT DEFAULT 'other'")
    except sqlite3.OperationalError: pass
    try:
        cursor.execute("ALTER TABLE characters ADD COLUMN aliases TEXT")
    except sqlite3.OperationalError: pass

    # 2. 图片表 (Images Table)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        character_id INTEGER NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
        filename TEXT NOT NULL,
        temp_path TEXT,
        favorites_path TEXT,
        thumbnail_path TEXT,
        original_source TEXT,
        source_url TEXT,
        source_id TEXT,
        author_name TEXT,
        author_url TEXT,
        title TEXT,
        copyright_info TEXT,
        width INTEGER DEFAULT 0,
        height INTEGER DEFAULT 0,
        file_size INTEGER DEFAULT 0,
        phash TEXT,
        dhash TEXT,
        ahash TEXT,
        status TEXT DEFAULT 'pending', -- pending, saved, deleted, cleaned
        rating TEXT DEFAULT 'sfw', -- sfw (全年龄)
        google_sync_status TEXT DEFAULT 'not_synced', -- not_synced, synced, failed
        google_photo_id TEXT,
        download_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        saved_time TIMESTAMP
    )
    """)

    try:
        cursor.execute("ALTER TABLE images ADD COLUMN rating TEXT DEFAULT 'sfw'")
    except sqlite3.OperationalError: pass
    try:
        cursor.execute("ALTER TABLE images ADD COLUMN batch_number INTEGER DEFAULT 1")
    except sqlite3.OperationalError: pass
    try:
        cursor.execute("ALTER TABLE images ADD COLUMN task_id TEXT")
    except sqlite3.OperationalError: pass
    try:
        cursor.execute("ALTER TABLE images ADD COLUMN user_id INTEGER")
    except sqlite3.OperationalError: pass
    cursor.execute("UPDATE images SET batch_number = 1 WHERE batch_number IS NULL OR batch_number = 0")

    # 3. 任务表 (Tasks Table)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        character_name TEXT NOT NULL,
        character_id INTEGER,
        rating TEXT DEFAULT 'sfw', -- sfw (全年龄)
        status TEXT DEFAULT 'queued', -- queued, searching, downloading, processing, completed, paused, failed, cancelled
        progress_current INTEGER DEFAULT 0,
        progress_total INTEGER DEFAULT 100,
        progress_message TEXT,
        result_count INTEGER DEFAULT 0,
        error_message TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    try:
        cursor.execute("ALTER TABLE tasks ADD COLUMN rating TEXT DEFAULT 'sfw'")
    except sqlite3.OperationalError: pass
    try:
        cursor.execute("ALTER TABLE tasks ADD COLUMN batch_number INTEGER")
    except sqlite3.OperationalError: pass
    try:
        cursor.execute("ALTER TABLE tasks ADD COLUMN user_id INTEGER")
    except sqlite3.OperationalError: pass

    # 4. 系统配置表 (Settings Table)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT,
        description TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # 5. 用户主表 (Users Table)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        nickname TEXT,
        avatar_url TEXT,
        role TEXT DEFAULT 'user', -- 'admin' or 'user'
        max_quota_mb INTEGER DEFAULT 500,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP
    )
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)")

    # 6. 注册邀请码表 (Invite Codes Table)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS invite_codes (
        code TEXT PRIMARY KEY,
        created_by INTEGER REFERENCES users(id),
        used_by INTEGER REFERENCES users(id),
        is_used INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        used_at TIMESTAMP
    )
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_invite_codes_used ON invite_codes(is_used)")

    # 7. 用户独立收藏映射表 (User Favorites Table - Complete Data Isolation)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_favorites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        image_id INTEGER NOT NULL REFERENCES images(id) ON DELETE CASCADE,
        custom_tag TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, image_id)
    )
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_user_fav_user ON user_favorites(user_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_user_fav_image ON user_favorites(image_id)")

    # 8. 接口安全与频率限制表 (Multi-worker Rate Limiting Table)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS auth_rate_limits (
        key TEXT NOT NULL,
        created_at REAL NOT NULL
    )
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_rate_limits_key_time ON auth_rate_limits(key, created_at)")

    # 核心索引
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_images_char_status ON images(character_id, status)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_images_phash ON images(phash)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_images_task_id ON images(task_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_images_user_id ON images(user_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_images_char_user_status ON images(character_id, user_id, status)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_images_user_batch ON images(user_id, batch_number, id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_user_fav_composite ON user_favorites(user_id, created_at DESC, image_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_characters_last_searched ON characters(last_searched_at DESC)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_tasks_created ON tasks(created_at DESC)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id)")

    # 8. 用户独立角色进度表 (User-Specific Character Crawl Progress)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_character_progress (
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        character_id INTEGER NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
        current_page_sfw INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, character_id)
    )
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_user_char_prog ON user_character_progress(user_id, character_id)")

    # 9. 授权设备通行表 (Device Authorization & Token Table)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS authorized_devices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        token TEXT UNIQUE NOT NULL,
        device_name TEXT NOT NULL,
        ip_address TEXT,
        user_agent TEXT,
        last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_auth_token ON authorized_devices(token)")

    # 默认系统设置项
    default_settings = [
        ("private_auth_enabled", "false", "是否开启全站私密防护 (未授权访客404)"),
        ("private_access_key", "aurora888", "全站隐形访问密码/PIN码 (未激活新设备首次配对用)"),
        ("max_search_limit", "100", "每次抓取检索的最大图片候选数量"),
        ("default_crawl_rating", "sfw", "默认抓取评级 (sfw: 全年龄)"),
        ("max_disk_usage_percent", "85", "磁盘空间保护阈值百分比"),
        ("pixiv_refresh_token", "", "Pixiv 官方数据源 OAuth Refresh Token"),
        ("safebooru_enabled", "true", "启用 Safebooru 官方 API 数据源"),
        ("danbooru_enabled", "true", "启用 Danbooru 官方 API 数据源"),
        ("gelbooru_enabled", "true", "启用 Gelbooru 官方 API 数据源"),
        ("zerochan_enabled", "true", "启用 Zerochan 官方数据源"),
        ("google_photos_sync_enabled", "false", "Google Photos 自动同步开关"),
        ("google_photos_client_id", "", "Google Photos OAuth Client ID"),
        ("google_photos_client_secret", "", "Google Photos OAuth Client Secret"),
        ("google_photos_refresh_token", "", "Google Photos OAuth Refresh Token"),
        ("google_photos_album_name", "Anime Gallery Favorites", "Google Photos 目标相册名称")
    ]
    for k, v, desc in default_settings:
        cursor.execute("INSERT OR IGNORE INTO settings (key, value, description) VALUES (?, ?, ?)", (k, v, desc))

    conn.commit()
    seed_users_and_invites(conn)
    cleanup_empty_characters(conn)
    sync_crawled_characters_metadata(conn)
    conn.close()
    logger.info("Database initialized successfully.")

def seed_users_and_invites(conn: sqlite3.Connection):
    """
    Seeds the initial admin account, migrates existing favorites to admin user,
    and seeds default invite codes.
    """
    cursor = conn.cursor()
    
    # 1. Seed initial admin user if no admin exists
    admin_row = cursor.execute("SELECT id FROM users WHERE role = 'admin' LIMIT 1").fetchone()
    admin_id = admin_row[0] if admin_row else None
    
    if not admin_id:
        try:
            from services.auth_utils import hash_password
            pwd_hash = hash_password("admin123")
        except Exception:
            pwd_hash = "pbkdf2_sha256$100000$admin$default"
            
        cursor.execute("""
            INSERT INTO users (username, password_hash, nickname, role, max_quota_mb, avatar_url)
            VALUES (?, ?, ?, 'admin', 5000, ?)
        """, ("admin", pwd_hash, "系统管理员", "/static/avatars/avatar_miku.webp"))
        admin_id = cursor.lastrowid
        logger.info(f"Seeded initial admin user account with id={admin_id}")

    # 2. Migrate existing saved images into user_favorites for admin (user_id=admin_id)
    cursor.execute("""
        INSERT OR IGNORE INTO user_favorites (user_id, image_id)
        SELECT ?, id FROM images WHERE status = 'saved'
    """, (admin_id,))

    # 3. Associate legacy unassigned tasks and images with admin
    cursor.execute("UPDATE tasks SET user_id = ? WHERE user_id IS NULL", (admin_id,))
    cursor.execute("UPDATE images SET user_id = ? WHERE user_id IS NULL", (admin_id,))

    # 4. Invalidate and purge predictable legacy unused invite codes
    cursor.execute("""
        DELETE FROM invite_codes 
        WHERE is_used = 0 AND (
            code IN ('AURORA-2026', 'AURORA-ANIME01', 'AURORA-ANIME02', 'AURORA-ANIME03')
            OR code LIKE 'AURORA-%'
        )
    """)

    # Seed fresh, high-entropy secure invite codes (4x4 blocks, 80-bit entropy) if no unused codes exist
    cursor.execute("SELECT COUNT(*) as cnt FROM invite_codes WHERE is_used = 0")
    if cursor.fetchone()["cnt"] == 0:
        charset = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"
        for _ in range(3):
            parts = ["".join(secrets.choice(charset) for _ in range(4)) for _ in range(4)]
            code = "-".join(parts)
            cursor.execute("""
                INSERT OR IGNORE INTO invite_codes (code, created_by, is_used)
                VALUES (?, ?, 0)
            """, (code, admin_id))

    # 5. Populate initial user_character_progress for users with existing images/crawls
    cursor.execute("""
        INSERT OR IGNORE INTO user_character_progress (user_id, character_id, current_page_sfw)
        SELECT DISTINCT i.user_id, i.character_id, 
            COALESCE(c.current_page_sfw, c.current_page, 1)
        FROM images i
        JOIN characters c ON i.character_id = c.id
        WHERE i.user_id IS NOT NULL
    """)

    conn.commit()
    logger.info("Initial user accounts, favorites migration, and invite codes seeded successfully.")

def cleanup_empty_characters(conn=None):
    close_after = False
    if conn is None:
        conn = get_connection()
        close_after = True

    cursor = conn.cursor()
    cursor.execute("""
        DELETE FROM characters 
        WHERE (SELECT COUNT(*) FROM images WHERE character_id = characters.id AND status IN ('pending', 'saved')) = 0
          AND (SELECT COUNT(*) FROM tasks WHERE character_id = characters.id) = 0
    """)
    conn.commit()
    if close_after:
        conn.close()
    logger.info("Cleaned up un-crawled empty characters from library.")

def sync_crawled_characters_metadata(conn=None):
    close_after = False
    if conn is None:
        conn = get_connection()
        close_after = True

    from services.character_catalog import CHARACTER_CATALOG
    catalog_map = {item["name"]: item for item in CHARACTER_CATALOG}

    cursor = conn.cursor()
    chars = cursor.execute("SELECT id, name, slug, avatar_url, game, aliases FROM characters").fetchall()

    for row in chars:
        name = row["name"]
        slug = row["slug"]
        meta = catalog_map.get(name)

        game = meta["game"] if meta else (row["game"] or "other")
        aliases_str = ",".join(meta.get("aliases", [])) if meta else (row["aliases"] or "")

        cursor.execute("""
            UPDATE characters 
            SET game = ?, aliases = ?
            WHERE id = ?
        """, (game, aliases_str, row["id"]))

    conn.commit()
    if close_after:
        conn.close()
    logger.info("Synced metadata for crawled characters.")

def seed_characters(conn=None):
    cleanup_empty_characters(conn)
    sync_crawled_characters_metadata(conn)

if __name__ == "__main__":
    init_db()

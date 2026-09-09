from pathlib import Path
import secrets
import sqlite3
import logging
import time
import asyncio
import re
from typing import Optional, List, Tuple, Dict, Any
from fastapi import APIRouter, Request, Response, HTTPException, Depends
from database import get_connection
from models import UserCreate, UserLogin, UserOut, TokenResponse, InviteCodeCreate, InviteCodeOut, ProfileUpdate, PasswordChange
from services.auth_utils import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_token,
    get_current_user,
    get_current_user_optional,
    get_current_admin,
    get_user_by_id
)

logger = logging.getLogger("anime_gallery.api.auth")

router = APIRouter(prefix="/api/auth", tags=["Auth"])

# =========================================================================
# High-Entropy Secure Invite Code Generator & Anti-Brute-Force Guard
# =========================================================================
# Unambiguous 32-character alphabet (excludes easily confused 0, O, 1, I)
INVITE_CHARSET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"

def generate_secure_invite_code(prefix: Optional[str] = None) -> str:
    """
    Generate high-entropy cryptographically secure invite codes without predictable patterns.
    Uses OS-level CSPRNG (secrets module) and unambiguous 32-character alphabet.
    - Default (no prefix): 4 blocks of 4 chars (16 chars, 80 bits entropy, ~1.2e24 combinations)
      e.g. "K7W9-PX2M-4VR8-QN3J"
    - With prefix: prefix + 3 blocks of 4 chars (12 chars, 60 bits entropy, ~1.15e18 combinations)
      e.g. "AURORA-7K9W-2MP4-VR8Q"
    """
    if prefix and prefix.strip():
        clean_prefix = re.sub(r'[^A-Z0-9]', '', prefix.strip().upper())
        if clean_prefix:
            parts = ["".join(secrets.choice(INVITE_CHARSET) for _ in range(4)) for _ in range(3)]
            return f"{clean_prefix}-{'-'.join(parts)}"

    parts = ["".join(secrets.choice(INVITE_CHARSET) for _ in range(4)) for _ in range(4)]
    return "-".join(parts)

def extract_client_ip(request: Request) -> str:
    real_ip = request.headers.get("X-Real-IP")
    if real_ip:
        return real_ip.strip()
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "127.0.0.1"

async def check_register_rate_limit(client_ip: str):
    now = time.time()
    conn = get_connection()
    try:
        # Clean expired records older than 60s
        conn.execute("DELETE FROM auth_rate_limits WHERE created_at < ?", (now - 60,))
        conn.commit()
        cnt_row = conn.execute(
            "SELECT COUNT(*) as cnt FROM auth_rate_limits WHERE key = ? AND created_at >= ?",
            (f"reg_fail:{client_ip}", now - 60)
        ).fetchone()
        cnt = cnt_row["cnt"] if cnt_row else 0
        if cnt >= 5:
            raise HTTPException(
                status_code=429,
                detail="邀请码尝试次数过多，系统已临时限制注册，请 1 分钟后再试"
            )
    finally:
        conn.close()

async def record_register_failure(client_ip: str):
    now = time.time()
    conn = get_connection()
    try:
        conn.execute(
            "INSERT INTO auth_rate_limits (key, created_at) VALUES (?, ?)",
            (f"reg_fail:{client_ip}", now)
        )
        conn.commit()
    finally:
        conn.close()
    # Throttle brute-force automated scanning with sleep
    await asyncio.sleep(0.6)

def clear_register_failures(client_ip: str):
    conn = get_connection()
    try:
        conn.execute("DELETE FROM auth_rate_limits WHERE key = ?", (f"reg_fail:{client_ip}",))
        conn.commit()
    finally:
        conn.close()

# =========================================================================
# 1. User Authentication Endpoints (Register, Login, Me, Logout)
# =========================================================================

@router.post("/register", response_model=TokenResponse)
async def register(req: UserCreate, response: Response, request: Request):
    client_ip = extract_client_ip(request)
    await check_register_rate_limit(client_ip)

    username = req.username.strip()
    invite_code_raw = req.invite_code.strip().upper()
    clean_code = invite_code_raw.replace(" ", "")
    clean_no_hyphen = clean_code.replace("-", "")
    nickname = req.nickname.strip() if req.nickname else username

    if len(username) < 3:
        raise HTTPException(status_code=400, detail="用户名至少需要 3 个字符")
    if len(req.password) < 6:
        raise HTTPException(status_code=400, detail="密码长度至少需要 6 位")

    conn = get_connection()
    try:
        # A. Check if username is already taken
        existing_user = conn.execute("SELECT id FROM users WHERE username = ? COLLATE NOCASE", (username,)).fetchone()
        if existing_user:
            raise HTTPException(status_code=400, detail="该用户名已被注册，请更换")

        # B. Atomic invite code reservation check to prevent race conditions
        # Supports flexible input: with or without hyphens
        cur = conn.execute("""
            UPDATE invite_codes 
            SET is_used = 1, used_at = CURRENT_TIMESTAMP 
            WHERE (code = ? COLLATE NOCASE OR REPLACE(code, '-', '') = ? COLLATE NOCASE) AND is_used = 0
        """, (clean_code, clean_no_hyphen))

        if cur.rowcount == 0:
            inv = conn.execute("""
                SELECT * FROM invite_codes 
                WHERE code = ? COLLATE NOCASE OR REPLACE(code, '-', '') = ? COLLATE NOCASE
            """, (clean_code, clean_no_hyphen)).fetchone()
            if not inv:
                await record_register_failure(client_ip)
                raise HTTPException(status_code=400, detail="邀请码无效，请核对后重试")
            else:
                await record_register_failure(client_ip)
                raise HTTPException(status_code=400, detail="该邀请码已被使用，请获取新邀请码")

        # Fetch the canonical code that was claimed
        claimed_code_row = conn.execute("""
            SELECT code FROM invite_codes 
            WHERE (code = ? COLLATE NOCASE OR REPLACE(code, '-', '') = ? COLLATE NOCASE)
        """, (clean_code, clean_no_hyphen)).fetchone()
        canonical_code = claimed_code_row["code"] if claimed_code_row else clean_code

        # C. Hash password & insert new user
        pwd_hash = hash_password(req.password)
        cur_user = conn.execute("""
            INSERT INTO users (username, password_hash, nickname, role, max_quota_mb, avatar_url)
            VALUES (?, ?, ?, 'user', 500, '/static/avatars/avatar_miku.webp')
        """, (username, pwd_hash, nickname))
        user_id = cur_user.lastrowid

        # D. Associate redeemed invite code with new user id
        conn.execute("""
            UPDATE invite_codes 
            SET used_by = ? 
            WHERE code = ? COLLATE NOCASE
        """, (user_id, canonical_code))

        conn.commit()

        # Registration succeeded: clear failure counter for this IP
        clear_register_failures(client_ip)
    except HTTPException:
        conn.rollback()
        raise
    except Exception as e:
        conn.rollback()
        logger.error(f"Registration error: {e}")
        raise HTTPException(status_code=500, detail=f"注册异常: {str(e)}")
    finally:
        conn.close()

    # E. Issue persistent 30-day JWT token
    token = create_access_token(user_id=user_id, username=username, role="user")

    # Set cookie for direct browser asset access
    response.set_cookie(
        key="auth_token",
        value=token,
        max_age=2592000, # 30 days
        path="/",
        httponly=False,
        samesite="lax"
    )

    user_data = get_user_by_id(user_id)
    return TokenResponse(
        token=token,
        token_type="bearer",
        user=UserOut(
            id=user_data["id"],
            username=user_data["username"],
            nickname=user_data["nickname"],
            avatar_url=user_data["avatar_url"],
            role=user_data["role"],
            max_quota_mb=user_data["max_quota_mb"],
            created_at=str(user_data["created_at"]),
            last_login=None,
            favorite_count=0,
            task_count=0
        )
    )

@router.post("/login", response_model=TokenResponse)
async def login(req: UserLogin, response: Response):
    username = req.username.strip()
    password = req.password

    conn = get_connection()
    user = conn.execute("SELECT * FROM users WHERE username = ? COLLATE NOCASE", (username,)).fetchone()
    if not user:
        conn.close()
        raise HTTPException(status_code=401, detail="用户名或密码错误")

    if not verify_password(password, user["password_hash"]):
        conn.close()
        raise HTTPException(status_code=401, detail="用户名或密码错误")

    # Update last login
    conn.execute("UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?", (user["id"],))
    conn.commit()
    conn.close()

    token = create_access_token(user_id=user["id"], username=user["username"], role=user["role"])

    response.set_cookie(
        key="auth_token",
        value=token,
        max_age=2592000,
        path="/",
        httponly=False,
        samesite="lax"
    )

    user_data = get_user_by_id(user["id"])
    return TokenResponse(
        token=token,
        token_type="bearer",
        user=UserOut(
            id=user_data["id"],
            username=user_data["username"],
            nickname=user_data["nickname"],
            avatar_url=user_data["avatar_url"],
            role=user_data["role"],
            max_quota_mb=user_data["max_quota_mb"],
            created_at=str(user_data["created_at"]),
            last_login=str(user_data["last_login"]) if user_data.get("last_login") else None,
            favorite_count=user_data.get("favorite_count", 0),
            task_count=user_data.get("task_count", 0)
        )
    )

@router.get("/me", response_model=UserOut)
async def get_my_profile(current_user: Dict[str, Any] = Depends(get_current_user)):
    user_data = get_user_by_id(current_user["id"])
    if not user_data:
        raise HTTPException(status_code=404, detail="User not found")

    return UserOut(
        id=user_data["id"],
        username=user_data["username"],
        nickname=user_data["nickname"],
        avatar_url=user_data["avatar_url"],
        role=user_data["role"],
        max_quota_mb=user_data["max_quota_mb"],
        created_at=str(user_data["created_at"]),
        last_login=str(user_data["last_login"]) if user_data.get("last_login") else None,
        favorite_count=user_data.get("favorite_count", 0),
        task_count=user_data.get("task_count", 0)
    )

@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie(key="auth_token", path="/")
    return {"status": "success", "message": "已安全退出登录"}

@router.post("/profile")
async def update_profile(req: ProfileUpdate, current_user: Dict[str, Any] = Depends(get_current_user)):
    nickname = req.nickname.strip()
    if not nickname:
        raise HTTPException(status_code=400, detail="昵称不能为空")
    conn = get_connection()
    try:
        conn.execute("UPDATE users SET nickname = ? WHERE id = ?", (nickname, current_user["id"]))
        conn.commit()
    finally:
        conn.close()
    return {"status": "success", "message": "个人昵称修改成功！", "nickname": nickname}

@router.post("/change-password")
async def change_password(req: PasswordChange, current_user: Dict[str, Any] = Depends(get_current_user)):
    if len(req.new_password) < 6:
        raise HTTPException(status_code=400, detail="新密码长度不能少于 6 位")
    conn = get_connection()
    try:
        user_row = conn.execute("SELECT password_hash FROM users WHERE id = ?", (current_user["id"],)).fetchone()
        if not user_row or not verify_password(req.old_password, user_row["password_hash"]):
            raise HTTPException(status_code=400, detail="原密码不正确，请核对后重试")
        new_hash = hash_password(req.new_password)
        conn.execute("UPDATE users SET password_hash = ? WHERE id = ?", (new_hash, current_user["id"]))
        conn.commit()
    finally:
        conn.close()
    return {"status": "success", "message": "密码修改成功，请牢记新密码！"}

# =========================================================================
# 2. Invite Code Management (Admin Only)
# =========================================================================

@router.get("/invites", response_model=List[InviteCodeOut])
async def list_invite_codes(current_admin: Dict[str, Any] = Depends(get_current_admin)):
    conn = get_connection()
    rows = conn.execute("""
        SELECT ic.code, ic.created_by, ic.used_by, ic.is_used, ic.created_at, ic.used_at,
               u.username as used_by_username
        FROM invite_codes ic
        LEFT JOIN users u ON ic.used_by = u.id
        ORDER BY ic.is_used ASC, ic.created_at DESC
    """).fetchall()
    conn.close()

    return [
        InviteCodeOut(
            code=r["code"],
            created_by=r["created_by"],
            used_by=r["used_by"],
            used_by_username=r["used_by_username"],
            is_used=bool(r["is_used"]),
            created_at=str(r["created_at"]),
            used_at=str(r["used_at"]) if r["used_at"] else None
        )
        for r in rows
    ]

@router.post("/invites", response_model=List[InviteCodeOut])
async def create_invite_codes(req: InviteCodeCreate, current_admin: Dict[str, Any] = Depends(get_current_admin)):
    count = req.count
    generated = []

    conn = get_connection()
    try:
        for _ in range(count):
            while True:
                code = generate_secure_invite_code(req.prefix)
                try:
                    conn.execute("""
                        INSERT INTO invite_codes (code, created_by, is_used)
                        VALUES (?, ?, 0)
                    """, (code, current_admin["id"]))
                    generated.append(code)
                    break
                except sqlite3.IntegrityError:
                    continue
        conn.commit()
    finally:
        conn.close()

    conn = get_connection()
    placeholders = ",".join(["?"] * len(generated))
    rows = conn.execute(f"SELECT * FROM invite_codes WHERE code IN ({placeholders})", generated).fetchall()
    conn.close()

    return [
        InviteCodeOut(
            code=r["code"],
            created_by=r["created_by"],
            used_by=r["used_by"],
            used_by_username=None,
            is_used=False,
            created_at=str(r["created_at"]),
            used_at=None
        )
        for r in rows
    ]

@router.delete("/invites/{code}")
async def delete_invite_code(code: str, current_admin: Dict[str, Any] = Depends(get_current_admin)):
    clean_code = code.strip().upper()
    conn = get_connection()
    try:
        inv = conn.execute("""
            SELECT * FROM invite_codes 
            WHERE code = ? COLLATE NOCASE OR REPLACE(code, '-', '') = ? COLLATE NOCASE
        """, (clean_code, clean_code.replace("-", ""))).fetchone()

        if not inv:
            raise HTTPException(status_code=404, detail="未找到该邀请码")
        if inv["is_used"]:
            raise HTTPException(status_code=400, detail="该邀请码已被用户使用，保留审计记录，无法删除")

        conn.execute("DELETE FROM invite_codes WHERE code = ?", (inv["code"],))
        conn.commit()
        return {"status": "success", "message": f"邀请码 {inv['code']} 已成功删除作废"}
    finally:
        conn.close()

# =========================================================================
# 3. Legacy Device Protection & Cloaking Compatibility
# =========================================================================

def get_master_magic_key() -> str:
    conn = get_connection()
    row = conn.execute("SELECT value FROM settings WHERE key = 'master_magic_key'").fetchone()
    if row and row["value"]:
        key = row["value"]
        conn.close()
        return key
    
    new_key = secrets.token_hex(20)
    conn.execute(
        "INSERT OR REPLACE INTO settings (key, value, description) VALUES (?, ?, ?)",
        ("master_magic_key", new_key, "一键隐形专属配对通行密钥")
    )
    conn.commit()
    conn.close()
    return new_key

def verify_token_in_db(token: str) -> Optional[dict]:
    if not token:
        return None
    try:
        conn = get_connection()
        row = conn.execute("SELECT * FROM authorized_devices WHERE token = ?", (token,)).fetchone()
        if row:
            conn.execute("UPDATE authorized_devices SET last_active = CURRENT_TIMESTAMP WHERE id = ?", (row["id"],))
            conn.commit()
            res = dict(row)
            conn.close()
            return res
        conn.close()
    except Exception as e:
        logger.error(f"Token verification error: {e}")
    return None

def is_private_auth_enabled() -> bool:
    try:
        conn = get_connection()
        row = conn.execute("SELECT value FROM settings WHERE key = 'private_auth_enabled'").fetchone()
        conn.close()
        if row and row["value"]:
            return row["value"].strip().lower() in ("true", "1", "yes", "on")
    except Exception as e:
        logger.error(f"Error checking private_auth_enabled: {e}")
    return False

def verify_request_access(request: Request) -> Tuple[bool, Optional[str]]:
    # Always allow access to login/register, status, static files, and SPA root routes
    path = request.url.path
    if (
        path.startswith("/api/auth/login")
        or path.startswith("/api/auth/register")
        or path.startswith("/api/auth/status")
        or path.startswith("/static")
        or path in ("/", "/favorites", "/characters", "/settings")
        or "/gallery" in path
    ):
        return (True, None)

    # If private access protection is disabled, allow public access
    if not is_private_auth_enabled():
        return (True, None)

    # Check JWT or User Token
    token = get_current_token(request)
    if token:
        from services.auth_utils import get_current_user_from_token
        if get_current_user_from_token(token):
            return (True, None)

    master_key = get_master_magic_key()
    magic_param = request.query_params.get("key") or request.query_params.get("auth_key")
    if magic_param and magic_param.strip() == master_key.strip():
        token = secrets.token_hex(32)
        user_agent = request.headers.get("user-agent", "Unknown")
        ip_addr = request.client.host if request.client else "Unknown"

        try:
            conn = get_connection()
            conn.execute("""
                INSERT INTO authorized_devices (token, device_name, ip_address, user_agent)
                VALUES (?, ?, ?, ?)
            """, (token, "我的专属认证设备", ip_addr, user_agent))
            conn.commit()
            conn.close()
        except Exception as e:
            logger.error(f"Failed to record authorized device: {e}")

        return (True, token)

    return (False, None)

@router.get("/status")
async def get_auth_status(request: Request, current_user: Optional[Dict[str, Any]] = Depends(get_current_user_optional)):
    auth_enabled = is_private_auth_enabled()
    token = get_current_token(request)
    device_info = verify_token_in_db(token) if token else None

    return {
        "auth_enabled": auth_enabled,
        "is_authenticated": (current_user is not None) or (device_info is not None) or (not auth_enabled),
        "user": current_user,
        "device_name": device_info.get("device_name") if device_info else None
    }

@router.get("/magic_info")
async def get_magic_info(request: Request, current_admin: Dict[str, Any] = Depends(get_current_admin)):
    key = get_master_magic_key()
    host = request.headers.get("host") or (request.client.host if request.client else "localhost:8088")
    scheme = request.headers.get("x-forwarded-proto") or request.url.scheme
    path_prefix = "/gallery" if "/gallery" in request.url.path else ""
    magic_url = f"{scheme}://{host}{path_prefix}/?key={key}"

    return {
        "magic_key": key,
        "magic_url": magic_url
    }

@router.post("/reset_magic_key")
async def reset_magic_key(request: Request, current_admin: Dict[str, Any] = Depends(get_current_admin)):
    new_key = secrets.token_hex(20)
    conn = get_connection()
    conn.execute(
        "UPDATE settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = 'master_magic_key'",
        (new_key,)
    )
    conn.commit()
    conn.close()

    host = request.headers.get("host") or (request.client.host if request.client else "localhost:8088")
    scheme = request.headers.get("x-forwarded-proto") or request.url.scheme
    path_prefix = "/gallery" if "/gallery" in request.url.path else ""
    magic_url = f"{scheme}://{host}{path_prefix}/?key={new_key}"

    return {
        "status": "success",
        "message": "已生成新的专属授权链接",
        "magic_key": new_key,
        "magic_url": magic_url
    }

@router.get("/devices")
async def list_authorized_devices(current_admin: Dict[str, Any] = Depends(get_current_admin)):
    conn = get_connection()
    rows = conn.execute("SELECT id, device_name, ip_address, user_agent, last_active, created_at FROM authorized_devices ORDER BY last_active DESC").fetchall()
    conn.close()
    return [dict(r) for r in rows]

@router.delete("/devices/{device_id}")
async def revoke_device(device_id: int, current_admin: Dict[str, Any] = Depends(get_current_admin)):
    conn = get_connection()
    conn.execute("DELETE FROM authorized_devices WHERE id = ?", (device_id,))
    conn.commit()
    conn.close()
    return {"status": "success", "message": f"设备 #{device_id} 授权已吊销"}
@router.get("/users")
async def list_registered_users(current_admin: Dict[str, Any] = Depends(get_current_admin)):
    conn = get_connection()
    rows = conn.execute("""
        SELECT id, username, nickname, avatar_url, role, max_quota_mb, created_at, last_login,
               (SELECT COUNT(*) FROM user_favorites WHERE user_id = users.id) as favorite_count,
               (SELECT COUNT(*) FROM tasks WHERE user_id = users.id) as task_count
        FROM users
        ORDER BY id ASC
    """).fetchall()
    conn.close()

    result = []
    for r in rows:
        d = dict(r)
        d["created_at"] = str(d["created_at"])
        d["last_login"] = str(d["last_login"]) if d.get("last_login") else None
        result.append(d)
    return result

@router.delete("/users/{user_id}")
async def delete_user(user_id: int, current_admin: Dict[str, Any] = Depends(get_current_admin)):
    conn = get_connection()
    try:
        user = conn.execute("SELECT id, username, nickname, role FROM users WHERE id = ?", (user_id,)).fetchone()
        if not user:
            raise HTTPException(status_code=404, detail="用户不存在")

        if user["id"] == current_admin["id"]:
            raise HTTPException(status_code=400, detail="不可删除当前登录的管理员账户")

        if user["role"] == "admin":
            raise HTTPException(status_code=400, detail="不可删除管理员账户")

        target_name = user["nickname"] or user["username"]

        # 1. 尝试取消/终止该用户正在运行的任务
        try:
            from services.task_manager import TaskManager
            tm = TaskManager()
            active_tasks = conn.execute(
                "SELECT id FROM tasks WHERE user_id = ? AND status IN ('queued', 'searching', 'downloading', 'processing')",
                (user_id,)
            ).fetchall()
            for t in active_tasks:
                try:
                    tm.cancel_task(t["id"])
                except Exception as ex:
                    logger.warning(f"Failed to cancel task {t['id']}: {ex}")
        except Exception as e:
            logger.warning(f"Task manager lookup failed during user deletion: {e}")

        # 2. 物理清理该用户的所有本地图片文件 (temp_path, favorites_path, thumbnail_path)
        img_rows = conn.execute(
            "SELECT id, temp_path, favorites_path, thumbnail_path FROM images WHERE user_id = ?",
            (user_id,)
        ).fetchall()

        deleted_files_count = 0
        for img in img_rows:
            for path_key in ["temp_path", "favorites_path", "thumbnail_path"]:
                p_val = img[path_key]
                if p_val:
                    try:
                        p = Path(p_val)
                        if p.exists() and p.is_file():
                            p.unlink(missing_ok=True)
                            deleted_files_count += 1
                    except Exception as e:
                        logger.warning(f"Failed to delete file {p_val} for user {user_id}: {e}")

        # 3. 清理用户收藏夹映射
        conn.execute("DELETE FROM user_favorites WHERE user_id = ?", (user_id,))
        # 预防性清理涉及该用户图片的任何残留收藏记录
        conn.execute("DELETE FROM user_favorites WHERE image_id IN (SELECT id FROM images WHERE user_id = ?)", (user_id,))

        # 4. 清除图片记录
        conn.execute("DELETE FROM images WHERE user_id = ?", (user_id,))

        # 5. 清理用户角色分页进度
        conn.execute("DELETE FROM user_character_progress WHERE user_id = ?", (user_id,))

        # 6. 清理用户任务
        conn.execute("DELETE FROM tasks WHERE user_id = ?", (user_id,))

        # 7. 邀请码彻底失效（删除该用户注册使用的邀请码以及其关联的邀请码）
        conn.execute("DELETE FROM invite_codes WHERE used_by = ? OR created_by = ?", (user_id, user_id))

        # 8. 删除用户账号记录
        conn.execute("DELETE FROM users WHERE id = ?", (user_id,))

        # 9. 重新统计角色库候选与收藏计数，并清理空角色
        conn.execute("""
            UPDATE characters 
            SET total_candidates = (SELECT COUNT(*) FROM images WHERE character_id = characters.id AND status IN ('pending', 'saved')),
                total_favorites = (SELECT COUNT(*) FROM user_favorites uf JOIN images i ON uf.image_id = i.id WHERE i.character_id = characters.id)
        """)

        conn.execute("""
            DELETE FROM characters 
            WHERE (SELECT COUNT(*) FROM images WHERE character_id = characters.id AND status IN ('pending', 'saved')) = 0
              AND (SELECT COUNT(*) FROM tasks WHERE character_id = characters.id) = 0
        """)

        conn.commit()
        logger.info(f"Admin {current_admin['username']} permanently deleted user {target_name} (id={user_id}) and purged {len(img_rows)} images ({deleted_files_count} files).")

        return {
            "status": "success",
            "message": f"用户【{target_name}】及其所有数据（图片、收藏、任务、邀请码）已彻底删除清除",
            "deleted_user_id": user_id,
            "deleted_images_count": len(img_rows),
            "deleted_files_count": deleted_files_count
        }
    finally:
        conn.close()


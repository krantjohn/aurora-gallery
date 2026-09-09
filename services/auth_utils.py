import os
import time
import json
import base64
import hmac
import hashlib
import secrets
import logging
from typing import Optional, Dict, Any
from fastapi import Request, HTTPException, Depends
from database import get_connection

logger = logging.getLogger("anime_gallery.services.auth_utils")

# 1. Password Hashing (PBKDF2-SHA256)
def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    iterations = 100000
    pwd_hash = hashlib.pbkdf2_hmac(
        'sha256',
        password.encode('utf-8'),
        salt.encode('utf-8'),
        iterations
    ).hex()
    return f"pbkdf2_sha256${iterations}${salt}${pwd_hash}"

def verify_password(password: str, hashed: str) -> bool:
    if not hashed or not password:
        return False
    try:
        parts = hashed.split('$')
        if len(parts) != 4 or parts[0] != 'pbkdf2_sha256':
            return False
        iterations = int(parts[1])
        salt = parts[2]
        expected_hash = parts[3]
        actual_hash = hashlib.pbkdf2_hmac(
            'sha256',
            password.encode('utf-8'),
            salt.encode('utf-8'),
            iterations
        ).hex()
        return hmac.compare_digest(actual_hash, expected_hash)
    except Exception as e:
        logger.error(f"Password verification exception: {e}")
        return False

# 2. JWT Secret Management
_CACHED_JWT_SECRET = None

def get_jwt_secret() -> str:
    global _CACHED_JWT_SECRET
    if _CACHED_JWT_SECRET:
        return _CACHED_JWT_SECRET

    conn = get_connection()
    row = conn.execute("SELECT value FROM settings WHERE key = 'jwt_secret_key'").fetchone()
    if row and row["value"]:
        _CACHED_JWT_SECRET = row["value"].strip()
        conn.close()
        return _CACHED_JWT_SECRET

    # Generate persistent 64-char secret
    new_secret = secrets.token_hex(32)
    conn.execute(
        "INSERT OR REPLACE INTO settings (key, value, description) VALUES (?, ?, ?)",
        ("jwt_secret_key", new_secret, "系统专属 JWT 签名密钥")
    )
    conn.commit()
    conn.close()
    _CACHED_JWT_SECRET = new_secret
    return new_secret

# 3. RFC 7519 JSON Web Token (HS256) implementation
def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode('utf-8').rstrip('=')

def _b64url_decode(s: str) -> bytes:
    pad = len(s) % 4
    if pad > 0:
        s += '=' * (4 - pad)
    return base64.urlsafe_b64decode(s.encode('utf-8'))

def create_access_token(user_id: int, username: str, role: str, expires_days: int = 30) -> str:
    header = {"alg": "HS256", "typ": "JWT"}
    now = int(time.time())
    payload = {
        "sub": str(user_id),
        "username": username,
        "role": role,
        "iat": now,
        "exp": now + (expires_days * 86400)
    }
    secret = get_jwt_secret().encode('utf-8')
    header_b64 = _b64url_encode(json.dumps(header, separators=(',', ':')).encode('utf-8'))
    payload_b64 = _b64url_encode(json.dumps(payload, separators=(',', ':')).encode('utf-8'))
    signing_input = f"{header_b64}.{payload_b64}".encode('utf-8')
    sig = hmac.new(secret, signing_input, hashlib.sha256).digest()
    return f"{header_b64}.{payload_b64}.{_b64url_encode(sig)}"

def decode_access_token(token: str) -> Optional[dict]:
    if not token:
        return None
    try:
        parts = token.strip().split('.')
        if len(parts) != 3:
            return None
        header_b64, payload_b64, sig_b64 = parts
        secret = get_jwt_secret().encode('utf-8')
        signing_input = f"{header_b64}.{payload_b64}".encode('utf-8')
        sig = hmac.new(secret, signing_input, hashlib.sha256).digest()
        if not hmac.compare_digest(sig, _b64url_decode(sig_b64)):
            return None
        payload = json.loads(_b64url_decode(payload_b64).decode('utf-8'))
        if "exp" in payload and payload["exp"] < int(time.time()):
            return None  # Token expired
        return payload
    except Exception:
        return None

# 4. User Retrieval & DB Lookups
def get_user_by_id(user_id: int) -> Optional[Dict[str, Any]]:
    try:
        conn = get_connection()
        row = conn.execute("""
            SELECT id, username, nickname, avatar_url, role, max_quota_mb, created_at, last_login,
                   (SELECT COUNT(*) FROM user_favorites WHERE user_id = users.id) as favorite_count,
                   (SELECT COUNT(*) FROM tasks WHERE user_id = users.id) as task_count
            FROM users 
            WHERE id = ?
        """, (user_id,)).fetchone()
        conn.close()
        if not row:
            return None
        res = dict(row)
        return res
    except Exception as e:
        logger.error(f"Error fetching user by id {user_id}: {e}")
        return None

def get_current_token(request: Request) -> Optional[str]:
    # 1. Bearer Header
    auth_header = request.headers.get("authorization")
    if auth_header and auth_header.startswith("Bearer "):
        val = auth_header.replace("Bearer ", "").strip()
        if val:
            return val

    # 2. Cookie
    token_cookie = request.cookies.get("auth_token")
    if token_cookie and token_cookie.strip():
        return token_cookie.strip()

    # 3. Query Param
    query_token = request.query_params.get("token") or request.query_params.get("key") or request.query_params.get("auth_key")
    if query_token and query_token.strip():
        return query_token.strip()

    return None

def get_current_user_from_token(token: str) -> Optional[Dict[str, Any]]:
    if not token:
        return None

    # A. Check JWT format
    payload = decode_access_token(token)
    if payload and "sub" in payload:
        try:
            uid = int(payload["sub"])
            user = get_user_by_id(uid)
            if user:
                return user
        except Exception:
            pass

    # B. Backward compatibility check with legacy master key or authorized devices
    try:
        conn = get_connection()
        magic_row = conn.execute("SELECT value FROM settings WHERE key = 'master_magic_key'").fetchone()
        pin_row = conn.execute("SELECT value FROM settings WHERE key = 'private_access_key'").fetchone()
        
        is_master = (magic_row and magic_row["value"] and token.strip() == magic_row["value"].strip()) or                     (pin_row and pin_row["value"] and token.strip() == pin_row["value"].strip())
        
        if not is_master:
            dev_row = conn.execute("SELECT id FROM authorized_devices WHERE token = ?", (token,)).fetchone()
            is_master = (dev_row is not None)

        if is_master:
            admin_row = conn.execute("SELECT * FROM users WHERE role = 'admin' ORDER BY id ASC LIMIT 1").fetchone()
            conn.close()
            if admin_row:
                return get_user_by_id(admin_row["id"])
        else:
            conn.close()
    except Exception as e:
        logger.error(f"Legacy auth check error: {e}")

    return None

# 5. FastAPI Dependencies
async def get_current_user_optional(request: Request) -> Optional[Dict[str, Any]]:
    token = get_current_token(request)
    if not token:
        return None
    return get_current_user_from_token(token)

async def get_current_user(request: Request) -> Dict[str, Any]:
    user = await get_current_user_optional(request)
    if not user:
        raise HTTPException(status_code=401, detail="请先登录系统")
    return user

async def get_current_admin(user: Dict[str, Any] = Depends(get_current_user)) -> Dict[str, Any]:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="需要管理员权限")
    return user

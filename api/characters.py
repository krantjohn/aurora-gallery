import os
from pathlib import Path
from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional, Dict, Any
from database import get_connection
from models import CharacterOut
from services.auth_utils import get_current_user_optional, get_current_user

router = APIRouter(prefix="/api/characters", tags=["Characters"])

_AVATAR_SET = None

def get_avatar_set() -> set:
    global _AVATAR_SET
    if _AVATAR_SET is None:
        avatar_dir = Path("/home/tt/services/anime-gallery/static/avatars")
        if not avatar_dir.exists():
            avatar_dir = Path("static/avatars")
        if avatar_dir.exists():
            _AVATAR_SET = set(p.name for p in avatar_dir.iterdir() if p.is_file())
        else:
            _AVATAR_SET = set()
    return _AVATAR_SET

def resolve_avatar(slug: str, existing_avatar: Optional[str]) -> Optional[str]:
    if existing_avatar:
        if "/data/anime-gallery/cache/" in existing_avatar:
            return existing_avatar.replace("/data/anime-gallery/cache/", "/api/media/cache/")
        return existing_avatar

    avatar_files = get_avatar_set()
    for ext in (".png", ".jpg", ".webp", ".svg"):
        if f"{slug}{ext}" in avatar_files:
            return f"/static/avatars/{slug}{ext}"
    return f"/static/avatars/{slug}.svg"

def get_user_character_stats(conn, user_id: int):
    # 1. Candidate counts per character for this user
    cand_rows = conn.execute("""
        SELECT character_id, COUNT(*) as cnt
        FROM images
        WHERE user_id = ? AND status IN ('pending', 'saved')
        GROUP BY character_id
    """, (user_id,)).fetchall()
    cand_map = {r["character_id"]: r["cnt"] for r in cand_rows}

    # 2. Favorite counts per character for this user
    fav_rows = conn.execute("""
        SELECT i.character_id, COUNT(DISTINCT uf.image_id) as cnt
        FROM user_favorites uf
        JOIN images i ON uf.image_id = i.id
        WHERE uf.user_id = ?
        GROUP BY i.character_id
    """, (user_id,)).fetchall()
    fav_map = {r["character_id"]: r["cnt"] for r in fav_rows}

    # 3. Latest cover thumbnail for active characters
    all_active_cids = list(set(cand_map.keys()) | set(fav_map.keys()))
    thumb_map = {}
    if all_active_cids:
        placeholders = ",".join("?" for _ in all_active_cids)
        thumb_rows = conn.execute(f"""
            SELECT character_id, thumbnail_path FROM (
                SELECT character_id, thumbnail_path,
                       ROW_NUMBER() OVER (PARTITION BY character_id ORDER BY (status = 'saved') DESC, id DESC) as rn
                FROM images
                WHERE user_id = ? AND thumbnail_path IS NOT NULL AND character_id IN ({placeholders})
            ) WHERE rn = 1
        """, [user_id] + all_active_cids).fetchall()
        thumb_map = {r["character_id"]: r["thumbnail_path"] for r in thumb_rows}

    return cand_map, fav_map, thumb_map, all_active_cids

@router.get("", response_model=List[CharacterOut])
async def list_characters(
    game: Optional[str] = None,
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user_optional)
):
    user_id = current_user["id"] if current_user else None

    # 未登录访客不展示任何用户的私有角色库
    if not user_id:
        return []

    conn = get_connection()
    cand_map, fav_map, thumb_map, active_cids = get_user_character_stats(conn, user_id)

    if not active_cids:
        conn.close()
        return []

    placeholders = ",".join("?" for _ in active_cids)
    query = f"""
        SELECT 
            c.id, c.name, c.slug, c.avatar_url, c.game, c.aliases, c.created_at, c.last_searched_at
        FROM characters c
        WHERE c.id IN ({placeholders})
    """
    params = list(active_cids)

    if game and game.lower() != "all":
        query += " AND c.game = ?"
        params.append(game.lower())

    query += " ORDER BY c.last_searched_at DESC NULLS LAST, c.created_at DESC"
    rows = conn.execute(query, params).fetchall()
    conn.close()

    results = []
    for r in rows:
        cid = r["id"]
        thumb = thumb_map.get(cid)
        if thumb and "/data/anime-gallery/cache/" in thumb:
            thumb = thumb.replace("/data/anime-gallery/cache/", "/api/media/cache/")

        avatar = resolve_avatar(r["slug"], r["avatar_url"])

        results.append(CharacterOut(
            id=r["id"],
            name=r["name"],
            slug=r["slug"],
            avatar_url=avatar,
            game=r["game"] if "game" in r.keys() and r["game"] else "other",
            aliases=r["aliases"].split(",") if "aliases" in r.keys() and r["aliases"] else [],
            created_at=str(r["created_at"]),
            last_searched_at=str(r["last_searched_at"]) if r["last_searched_at"] else None,
            total_candidates=cand_map.get(cid, 0),
            total_favorites=fav_map.get(cid, 0),
            cover_thumb=thumb
        ))
    return results

@router.get("/catalog")
async def get_game_catalog(
    game: Optional[str] = None,
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user_optional)
):
    from services.character_catalog import CHARACTER_CATALOG
    user_id = current_user["id"] if current_user else None

    conn = get_connection()
    crawled_rows = conn.execute("SELECT id, name, avatar_url FROM characters").fetchall()

    cand_map, fav_map, thumb_map, _ = (
        get_user_character_stats(conn, user_id) if user_id else ({}, {}, {}, [])
    )
    conn.close()

    crawled_map = {
        r["name"]: {
            "id": r["id"],
            "avatar_url": r["avatar_url"],
            "total_candidates": cand_map.get(r["id"], 0),
            "total_favorites": fav_map.get(r["id"], 0),
            "cover_thumb": thumb_map.get(r["id"])
        }
        for r in crawled_rows
    }

    catalog = []
    for item in CHARACTER_CATALOG:
        if game and game.lower() != "all" and item["game"].lower() != game.lower():
            continue

        crawled_info = crawled_map.get(item["name"])
        has_crawled = bool(crawled_info and (crawled_info["total_candidates"] > 0 or crawled_info["total_favorites"] > 0))

        if crawled_info and crawled_info.get("cover_thumb"):
            cover = crawled_info["cover_thumb"]
        elif crawled_info and crawled_info.get("avatar_url"):
            cover = crawled_info["avatar_url"]
        else:
            cover = resolve_avatar(item["slug"], None)

        if cover and "/data/anime-gallery/cache/" in cover:
            cover = cover.replace("/data/anime-gallery/cache/", "/api/media/cache/")

        catalog.append({
            "id": crawled_info["id"] if crawled_info else None,
            "name": item["name"],
            "slug": item["slug"],
            "game": item["game"],
            "game_name": item.get("game_name", "游戏角色"),
            "aliases": item.get("aliases", []),
            "accent_color": item.get("accent_color", "#c5a880"),
            "avatar_url": cover,
            "has_crawled": has_crawled,
            "total_candidates": crawled_info["total_candidates"] if crawled_info else 0,
            "total_favorites": crawled_info["total_favorites"] if crawled_info else 0
        })

    return catalog

@router.get("/{name_or_id}")
async def get_character(
    name_or_id: str,
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user_optional)
):
    conn = get_connection()
    if name_or_id.isdigit():
        row = conn.execute("SELECT * FROM characters WHERE id = ?", (int(name_or_id),)).fetchone()
    else:
        clean = name_or_id.strip()
        row = conn.execute("SELECT * FROM characters WHERE name = ? OR slug = ?", (clean, clean)).fetchone()

    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Character not found")

    cid = row["id"]
    user_id = current_user["id"] if current_user else None
    if user_id:
        cand_count = conn.execute(
            "SELECT COUNT(*) FROM images WHERE character_id = ? AND user_id = ? AND status IN ('pending', 'saved')",
            (cid, user_id)
        ).fetchone()[0]
        fav_count = conn.execute("""
            SELECT COUNT(DISTINCT uf.image_id) 
            FROM user_favorites uf 
            JOIN images i ON uf.image_id = i.id 
            WHERE i.character_id = ? AND uf.user_id = ?
        """, (cid, user_id)).fetchone()[0]
    else:
        cand_count = 0
        fav_count = 0
    conn.close()

    avatar = row["avatar_url"]
    if avatar and "/data/anime-gallery/cache/" in avatar:
        avatar = avatar.replace("/data/anime-gallery/cache/", "/api/media/cache/")

    return {
        "id": row["id"],
        "name": row["name"],
        "slug": row["slug"],
        "game": row["game"] if "game" in row.keys() and row["game"] else "other",
        "aliases": row["aliases"] if "aliases" in row.keys() else None,
        "avatar_url": avatar,
        "created_at": str(row["created_at"]),
        "last_searched_at": str(row["last_searched_at"]) if row["last_searched_at"] else None,
        "total_candidates": cand_count,
        "total_favorites": fav_count
    }

@router.delete("/{char_id}")
async def delete_character(
    char_id: int,
    delete_favorites: bool = False,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    from services.storage_service import StorageService
    res = StorageService.cleanup_character_space(
        char_id,
        user_id=current_user["id"],
        delete_favorites=delete_favorites,
        is_admin=(current_user.get("role") == "admin")
    )
    if res.get("status") == "error":
        raise HTTPException(status_code=404, detail="Character not found")
    return res

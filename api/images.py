from fastapi import APIRouter, HTTPException, Query, Response, Depends
from fastapi.responses import FileResponse
from typing import List, Optional, Dict, Any
from pathlib import Path
from database import get_connection
from models import ImageOut, BatchActionRequest
from services.storage_service import StorageService
from services.auth_utils import get_current_user_optional, get_current_user, get_current_admin
from config import DATA_ROOT, TEMP_DIR, FAVORITES_DIR, CACHE_DIR

router = APIRouter(prefix="/api/images", tags=["Images"])
media_router = APIRouter(prefix="/api/media", tags=["Media"])

@router.get("", response_model=List[ImageOut])
async def list_images(
    character_id: Optional[int] = None,
    character_name: Optional[str] = None,
    status: Optional[str] = Query(None, description="pending, saved, all"),
    rating: Optional[str] = Query(None, description="sfw, all"),
    after_id: Optional[int] = Query(None, description="Only images with id > after_id for incremental streaming"),
    task_id: Optional[str] = Query(None, description="Only images from this task"),
    batch_number: Optional[int] = Query(None, description="Filter images by batch_number"),
    limit: int = Query(200, ge=1, le=500),
    offset: int = Query(0, ge=0),
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user_optional)
):
    conn = get_connection()
    user_id = current_user["id"] if current_user else None

    # 未登录访客不展示任何私有图片库
    if not user_id:
        conn.close()
        return []

    # Case A: User explicitly requesting favorites tab (status == 'saved')
    if status == "saved":
        query = """
            SELECT i.*, c.name as character_name, 1 as is_user_fav
            FROM user_favorites uf
            JOIN images i ON uf.image_id = i.id
            JOIN characters c ON i.character_id = c.id
            WHERE uf.user_id = ?
        """
        params = [user_id]

        if character_id:
            query += " AND i.character_id = ?"
            params.append(character_id)
        elif character_name:
            clean_name = character_name.strip()
            query += " AND (c.name = ? OR c.slug = ?)"
            params.extend([clean_name, clean_name])

        query += " AND i.rating = 'sfw'"

        if task_id:
            query += " AND i.task_id = ?"
            params.append(task_id)

        query += " ORDER BY uf.created_at DESC, i.id DESC LIMIT ? OFFSET ?"
        params.extend([limit, offset])

        rows = conn.execute(query, params).fetchall()
        conn.close()

    # Case B: Regular candidates gallery or all (User-Isolated)
    else:
        query = """
            SELECT i.*, c.name as character_name,
                   (SELECT 1 FROM user_favorites uf WHERE uf.user_id = ? AND uf.image_id = i.id) as is_user_fav
            FROM images i
            JOIN characters c ON i.character_id = c.id
            WHERE i.user_id = ?
        """
        params = [user_id, user_id]

        if character_id:
            query += " AND i.character_id = ?"
            params.append(character_id)
        elif character_name:
            clean_name = character_name.strip()
            query += " AND (c.name = ? OR c.slug = ?)"
            params.extend([clean_name, clean_name])

        if status and status != "all":
            query += " AND i.status = ?"
            params.append(status)
        else:
            query += " AND i.status IN ('pending', 'saved')"

        query += " AND i.rating = 'sfw'"

        if after_id is not None:
            query += " AND i.id > ?"
            params.append(after_id)

        if task_id:
            query += " AND i.task_id = ?"
            params.append(task_id)

        if batch_number is not None:
            query += " AND i.batch_number = ?"
            params.append(batch_number)

        query += " ORDER BY i.id ASC LIMIT ? OFFSET ?"
        params.extend([limit, offset])

        rows = conn.execute(query, params).fetchall()
        conn.close()

    results = []
    for r in rows:
        char_name = r["character_name"]
        filename = r["filename"]
        is_fav = bool(r["is_user_fav"]) if "is_user_fav" in r.keys() else False

        thumb_url = f"/api/media/cache/{char_name}/thumb_{Path(filename).stem}.webp"
        temp_url = f"/api/media/temp/{char_name}/{filename}" if r["temp_path"] else None
        fav_url = f"/api/media/favorites/{char_name}/{filename}" if r["favorites_path"] else None

        user_status = "saved" if is_fav else ("pending" if r["status"] == "saved" else r["status"])

        results.append(ImageOut(
            id=r["id"],
            character_id=r["character_id"],
            filename=filename,
            rating=r["rating"] if "rating" in r.keys() and r["rating"] else "sfw",
            batch_number=r["batch_number"] if "batch_number" in r.keys() and r["batch_number"] else 1,
            task_id=r["task_id"] if "task_id" in r.keys() and r["task_id"] else None,
            user_id=r["user_id"] if "user_id" in r.keys() and r["user_id"] else None,
            is_favorite=is_fav,
            temp_url=temp_url,
            favorites_url=fav_url,
            thumbnail_url=thumb_url,
            original_source=r["original_source"],
            source_url=r["source_url"],
            author_name=r["author_name"],
            author_url=r["author_url"],
            title=r["title"],
            copyright_info=r["copyright_info"],
            width=r["width"],
            height=r["height"],
            file_size=r["file_size"],
            phash=r["phash"],
            status=user_status,
            download_time=str(r["download_time"]) if r["download_time"] else None,
            saved_time=str(r["saved_time"]) if r["saved_time"] else None
        ))
    return results

@router.get("/favorites", response_model=List[ImageOut])
async def get_user_favorites(
    character_name: Optional[str] = None,
    rating: Optional[str] = None,
    limit: int = Query(200, ge=1, le=500),
    offset: int = Query(0, ge=0),
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    conn = get_connection()
    query = """
        SELECT i.*, c.name as character_name, 1 as is_user_fav
        FROM user_favorites uf
        JOIN images i ON uf.image_id = i.id
        JOIN characters c ON i.character_id = c.id
        WHERE uf.user_id = ?
    """
    params = [current_user["id"]]

    if character_name:
        clean_name = character_name.strip()
        query += " AND (c.name = ? OR c.slug = ?)"
        params.extend([clean_name, clean_name])

    if rating and rating != "all":
        query += " AND i.rating = ?"
        params.append(rating)

    query += " ORDER BY uf.created_at DESC, i.id DESC LIMIT ? OFFSET ?"
    params.extend([limit, offset])

    rows = conn.execute(query, params).fetchall()
    conn.close()

    results = []
    for r in rows:
        char_name = r["character_name"]
        filename = r["filename"]
        thumb_url = f"/api/media/cache/{char_name}/thumb_{Path(filename).stem}.webp"
        temp_url = f"/api/media/temp/{char_name}/{filename}" if r["temp_path"] else None
        fav_url = f"/api/media/favorites/{char_name}/{filename}" if r["favorites_path"] else None

        results.append(ImageOut(
            id=r["id"],
            character_id=r["character_id"],
            filename=filename,
            rating=r["rating"] if "rating" in r.keys() and r["rating"] else "sfw",
            batch_number=r["batch_number"] if "batch_number" in r.keys() and r["batch_number"] else 1,
            task_id=r["task_id"] if "task_id" in r.keys() and r["task_id"] else None,
            user_id=r["user_id"] if "user_id" in r.keys() and r["user_id"] else None,
            is_favorite=True,
            temp_url=temp_url,
            favorites_url=fav_url,
            thumbnail_url=thumb_url,
            original_source=r["original_source"],
            source_url=r["source_url"],
            author_name=r["author_name"],
            author_url=r["author_url"],
            title=r["title"],
            copyright_info=r["copyright_info"],
            width=r["width"],
            height=r["height"],
            file_size=r["file_size"],
            phash=r["phash"],
            status="saved",
            download_time=str(r["download_time"]) if r["download_time"] else None,
            saved_time=str(r["saved_time"]) if r["saved_time"] else None
        ))
    return results

@router.post("/favorites/clear")
async def clear_all_favorites(
    character_name: Optional[str] = None,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    count = StorageService.clear_all_favorites(user_id=current_user["id"], character_name=character_name)
    return {
        "status": "success",
        "message": f"已成功清空 {count} 张专属收藏图片",
        "count": count
    }

@router.post("/{image_id}/favorite")
async def save_favorite(
    image_id: int,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    conn = get_connection()
    img = conn.execute("SELECT id FROM images WHERE id = ?", (image_id,)).fetchone()
    conn.close()
    if not img:
        raise HTTPException(status_code=404, detail="图片不存在")

    ok = StorageService.save_favorite_image(image_id, user_id=current_user["id"])
    if not ok:
        raise HTTPException(status_code=400, detail="收藏保存失败")
    return {"status": "success", "message": f"Image {image_id} saved to favorites", "image_id": image_id}

@router.delete("/{image_id}/favorite")
@router.post("/{image_id}/unfavorite")
async def remove_favorite(
    image_id: int,
    remove_file: bool = False,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    conn = get_connection()
    img = conn.execute("SELECT id FROM images WHERE id = ?", (image_id,)).fetchone()
    conn.close()
    if not img:
        raise HTTPException(status_code=404, detail="图片不存在")

    ok = StorageService.remove_from_favorites(image_id, user_id=current_user["id"], remove_file=remove_file)
    if not ok:
        raise HTTPException(status_code=400, detail="取消收藏失败")
    return {"status": "success", "message": f"Image {image_id} removed from favorites", "image_id": image_id}

@router.api_route("/{image_id}/download", methods=["GET", "HEAD"])
async def download_original_image(image_id: int):
    conn = get_connection()
    row = conn.execute("""
        SELECT i.*, c.name as character_name 
        FROM images i
        JOIN characters c ON i.character_id = c.id
        WHERE i.id = ?
    """, (image_id,)).fetchone()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="Image not found")

    file_path = None
    if row["favorites_path"] and Path(row["favorites_path"]).exists():
        file_path = Path(row["favorites_path"])
    elif row["temp_path"] and Path(row["temp_path"]).exists():
        file_path = Path(row["temp_path"])

    if not file_path or not file_path.exists():
        raise HTTPException(status_code=404, detail="Original master file no longer exists on server disk")

    media_type = "image/webp" if file_path.suffix.lower() == ".webp" else "image/jpeg"
    if file_path.suffix.lower() == ".png": media_type = "image/png"

    char_name = row["character_name"]
    ext = file_path.suffix
    download_filename = f"{char_name}_{row['id']}{ext}"

    return FileResponse(
        str(file_path),
        media_type=media_type,
        filename=download_filename
    )

@router.delete("/{image_id}")
async def delete_image(
    image_id: int,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    conn = get_connection()
    img = conn.execute("SELECT * FROM images WHERE id = ?", (image_id,)).fetchone()
    conn.close()
    if not img:
        raise HTTPException(status_code=404, detail="图片不存在")

    is_admin = (current_user["role"] == "admin")
    is_owner = (img["user_id"] == current_user["id"])

    if not is_admin and not is_owner:
        conn = get_connection()
        is_fav = conn.execute("SELECT 1 FROM user_favorites WHERE user_id = ? AND image_id = ?", (current_user["id"], image_id)).fetchone()
        conn.close()
        if is_fav:
            StorageService.remove_from_favorites(image_id, user_id=current_user["id"])
            return {"status": "success", "message": f"Image {image_id} removed from user favorites"}
        raise HTTPException(status_code=403, detail="无权操作他人图片")

    ok = StorageService.delete_single_image(image_id)
    if not ok:
        raise HTTPException(status_code=400, detail="Failed to delete image")
    return {"status": "success", "message": f"Image {image_id} deleted"}

@router.post("/batch")
async def batch_action(
    req: BatchActionRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    action = req.action.lower()
    if action in ("save", "favorite"):
        success_count = sum(1 for img_id in req.image_ids if StorageService.save_favorite_image(img_id, user_id=current_user["id"]))
        return {"status": "success", "action": "save", "count": success_count}
    elif action in ("unfavorite", "remove"):
        success_count = sum(1 for img_id in req.image_ids if StorageService.remove_from_favorites(img_id, user_id=current_user["id"]))
        return {"status": "success", "action": "unfavorite", "count": success_count}
    elif action == "delete":
        conn = get_connection()
        user_id = current_user["id"]
        is_admin = (current_user["role"] == "admin")
        if not req.image_ids:
            conn.close()
            return {"status": "success", "action": "delete", "count": 0}

        placeholders = ",".join("?" for _ in req.image_ids)
        if is_admin:
            valid_ids = req.image_ids
        else:
            rows = conn.execute(f"SELECT id FROM images WHERE id IN ({placeholders}) AND user_id = ?", (*req.image_ids, user_id)).fetchall()
            valid_ids = [r["id"] for r in rows]
        conn.close()
        success_count = sum(1 for img_id in valid_ids if StorageService.delete_single_image(img_id))
        return {"status": "success", "action": "delete", "count": success_count}
    else:
        raise HTTPException(status_code=400, detail=f"Unknown batch action: {req.action}")

@media_router.get("/{folder_type}/{character_name}/{filename}")
async def serve_media(folder_type: str, character_name: str, filename: str):
    if folder_type == "temp":
        base_dir = TEMP_DIR
    elif folder_type == "favorites":
        base_dir = FAVORITES_DIR
    elif folder_type == "cache":
        base_dir = CACHE_DIR
    else:
        raise HTTPException(status_code=400, detail="Invalid folder type")

    file_path = base_dir / character_name.strip() / filename
    if not file_path.exists():
        if folder_type == "cache":
            temp_path = TEMP_DIR / character_name.strip() / filename.replace("thumb_", "").replace(".webp", ".jpg")
            if temp_path.exists():
                return FileResponse(path=str(temp_path))
        raise HTTPException(status_code=404, detail="Media not found")

    media_type = "image/jpeg"
    ext = file_path.suffix.lower()
    if ext == ".png": media_type = "image/png"
    elif ext == ".webp": media_type = "image/webp"

    headers = {"Cache-Control": "public, max-age=86400, immutable"}
    return FileResponse(path=str(file_path), media_type=media_type, headers=headers)

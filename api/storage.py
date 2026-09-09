import asyncio
from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import FileResponse
from typing import Optional, Dict, Any
from pathlib import Path
from services.storage_service import StorageService
from services.auth_utils import get_current_user, get_current_user_optional, get_current_admin
from config import CACHE_DIR

router = APIRouter(prefix="/api/storage", tags=["Storage"])
_export_lock = asyncio.Lock()

@router.post("/clean-temp/{character_name}")
async def clean_character_temp_candidates(
    character_name: str,
    current_admin: Dict[str, Any] = Depends(get_current_admin)
):
    """
    CRITICAL: Cleans temporary candidate files for the given character,
    preserving all favorited images in /data/anime-gallery/favorites/<character_name>/.
    """
    char_clean = character_name.strip()
    if not char_clean:
        raise HTTPException(status_code=400, detail="Character name required")

    result = StorageService.clean_character_temp(char_clean)
    return {
        "status": "success",
        "message": f"已成功清理【{char_clean}】的所有临时图片（共 {result['cleaned_temp_count']} 张），已收藏的图片已安全保留！",
        "details": result
    }

@router.post("/clean-temp-all")
async def clean_all_temp_candidates(
    scope: str = "self",
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """
    Cleans candidate temp files and unreferenced cache.
    - Default (scope='self'): STRICTLY isolated to current_user['id'].
      Other users' candidates and character galleries are 100% untouched.
    - If scope='all' and current_user is admin: cleans system-wide unreferenced temp files.
    - Guarantees that ALL users' favorites are 100% strictly preserved.
    """
    user_id = current_user["id"]
    if scope == "all" and current_user.get("role") == "admin":
        user_id = None

    result = StorageService.purge_all_temp_and_cache(user_id=user_id)
    scope_text = "当前账号" if user_id else "全站"
    return {
        "status": "success",
        "message": f"已成功清理【{scope_text}】的 {result['cleaned_temp_count']} 张临时待选图片，已收藏的图片（共 {result['preserved_favorites_count']} 张）已安全保留！",
        "details": result
    }

@router.post("/clean-favorites")
async def clean_all_favorites(
    character_name: str = None,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Cleans favorites for the current user across all characters or for a specific character."""
    count = StorageService.clear_all_favorites(user_id=current_user["id"], character_name=character_name)
    return {
        "status": "success",
        "message": f"已成功清空 {count} 张收藏图片",
        "count": count
    }

@router.get("/stats")
async def get_storage_stats(current_user: Optional[Dict[str, Any]] = Depends(get_current_user_optional)):
    user_id = current_user["id"] if current_user else None
    return StorageService.get_storage_stats(user_id=user_id)

@router.api_route("/export-zip", methods=["GET", "HEAD"])
async def export_favorites_zip(current_user: Optional[Dict[str, Any]] = Depends(get_current_user_optional)):
    """Packages user favorites into a downloadable zip file with instant streaming and range support."""
    user_id = current_user["id"] if current_user else None
    if not user_id:
        raise HTTPException(status_code=401, detail="请先登录后再导出收藏夹")

    zip_filename = f"anime_favorites_user_{user_id}.zip" if current_user.get("role") != "admin" else "anime_favorites_all.zip"
    zip_path = CACHE_DIR / zip_filename

    async with _export_lock:
        await asyncio.to_thread(StorageService.export_favorites_zip, zip_path, user_id=user_id)

    if not zip_path.exists() or zip_path.stat().st_size == 0:
        raise HTTPException(status_code=404, detail="收藏夹暂无图片可供打包下载")

    return FileResponse(
        path=str(zip_path),
        media_type="application/zip",
        filename=zip_filename,
        headers={
            "Cache-Control": "private, no-transform, max-age=60",
            "Accept-Ranges": "bytes",
            "X-Accel-Buffering": "no",
        }
    )

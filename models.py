from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

class UserBase(BaseModel):
    username: str
    nickname: Optional[str] = None
    avatar_url: Optional[str] = None

class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=32, description="用户名 (3-32位字符)")
    password: str = Field(..., min_length=6, max_length=128, description="用户登录密码")
    invite_code: str = Field(..., min_length=4, max_length=64, description="系统注册邀请码")
    nickname: Optional[str] = Field(None, max_length=32, description="用户个性昵称")

class UserLogin(BaseModel):
    username: str
    password: str

class ProfileUpdate(BaseModel):
    nickname: str = Field(..., min_length=1, max_length=32)

class PasswordChange(BaseModel):
    old_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=6, max_length=128)

class UserOut(UserBase):
    id: int
    role: str = "user"  # admin, user
    max_quota_mb: int = 500
    created_at: str
    last_login: Optional[str] = None
    favorite_count: Optional[int] = 0
    task_count: Optional[int] = 0

class InviteCodeCreate(BaseModel):
    count: int = Field(default=1, ge=1, le=50)
    prefix: Optional[str] = None

class InviteCodeOut(BaseModel):
    code: str
    created_by: Optional[int] = None
    used_by: Optional[int] = None
    used_by_username: Optional[str] = None
    is_used: bool = False
    created_at: str
    used_at: Optional[str] = None

class TokenResponse(BaseModel):
    token: str
    token_type: str = "bearer"
    user: UserOut

class CharacterBase(BaseModel):
    name: str
    avatar_url: Optional[str] = None
    game: Optional[str] = "other"
    aliases: Optional[List[str]] = []

class CharacterOut(CharacterBase):
    id: int
    slug: str
    created_at: str
    last_searched_at: Optional[str] = None
    total_candidates: int = 0
    total_favorites: int = 0
    cover_thumb: Optional[str] = None

class ImageOut(BaseModel):
    id: int
    character_id: int
    filename: str
    rating: Optional[str] = "sfw"
    batch_number: Optional[int] = 1
    task_id: Optional[str] = None
    user_id: Optional[int] = None
    is_favorite: Optional[bool] = False
    temp_url: Optional[str] = None
    favorites_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    original_source: Optional[str] = None
    source_url: Optional[str] = None
    author_name: Optional[str] = None
    author_url: Optional[str] = None
    title: Optional[str] = None
    copyright_info: Optional[str] = None
    width: Optional[int] = 0
    height: Optional[int] = 0
    file_size: Optional[int] = 0
    phash: Optional[str] = None
    status: str
    download_time: Optional[str] = None
    saved_time: Optional[str] = None

class TaskCreate(BaseModel):
    character_name: str
    limit: int = Field(default=100, ge=1, le=300)
    rating: str = Field(default="sfw", description="Rating attribute: 'sfw'")
    sources: Optional[List[str]] = None

class TaskOut(BaseModel):
    id: str
    character_name: str
    character_id: Optional[int] = None
    user_id: Optional[int] = None
    batch_number: Optional[int] = None
    rating: Optional[str] = "sfw"
    status: str
    progress_current: int
    progress_total: int
    progress_message: Optional[str] = None
    result_count: int = 0
    error_message: Optional[str] = None
    created_at: str
    updated_at: str

class BatchActionRequest(BaseModel):
    image_ids: List[int]
    action: str  # save, delete, favorite, unfavorite, clean

class SettingUpdate(BaseModel):
    settings: Dict[str, str]

class ImageCandidate(BaseModel):
    image_url: str
    source_url: str
    source_name: str
    source_id: Optional[str] = None
    character_name: Optional[str] = None
    original_source: Optional[str] = None
    author_name: Optional[str] = None
    author_url: Optional[str] = None
    title: Optional[str] = None
    copyright_info: Optional[str] = None
    width: Optional[int] = 0
    height: Optional[int] = 0
    file_size: Optional[int] = 0
    preview_url: Optional[str] = None
    rating: Optional[str] = "sfw"
    score: Optional[int] = 0
    tags: Optional[List[str]] = []
    headers: Optional[Dict[str, str]] = None

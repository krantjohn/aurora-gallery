from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional, Dict, Any
from database import get_connection
from models import TaskCreate, TaskOut
from services.task_manager import TaskManager
from services.auth_utils import get_current_user, get_current_user_optional, get_current_admin

router = APIRouter(prefix="/api/tasks", tags=["Tasks"])
task_manager = TaskManager()

@router.post("", response_model=TaskOut)
async def create_task(
    req: TaskCreate,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    char_name = req.character_name.strip()
    if not char_name:
        raise HTTPException(status_code=400, detail="角色名称不能为空")

    task_rating = "sfw"
    task_id = task_manager.create_task(
        character_name=char_name,
        limit=req.limit,
        rating=task_rating,
        user_id=current_user["id"]
    )

    conn = get_connection()
    try:
        row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    finally:
        conn.close()

    return TaskOut(
        id=row["id"],
        character_name=row["character_name"],
        character_id=row["character_id"],
        user_id=row["user_id"] if "user_id" in row.keys() else current_user["id"],
        batch_number=row["batch_number"] if "batch_number" in row.keys() else None,
        rating=row["rating"] if "rating" in row.keys() and row["rating"] else "sfw",
        status=row["status"],
        progress_current=row["progress_current"],
        progress_total=row["progress_total"],
        progress_message=row["progress_message"],
        result_count=row["result_count"],
        error_message=row["error_message"],
        created_at=str(row["created_at"]),
        updated_at=str(row["updated_at"])
    )

@router.get("", response_model=List[TaskOut])
async def list_tasks(
    limit: int = 15,
    all: bool = False,
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user_optional)
):
    if not current_user:
        return []

    conn = get_connection()
    if all and current_user.get("role") == "admin":
        rows = conn.execute("SELECT * FROM tasks ORDER BY created_at DESC LIMIT ?", (limit,)).fetchall()
    else:
        rows = conn.execute("SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC LIMIT ?", (current_user["id"], limit)).fetchall()
    conn.close()

    return [
        TaskOut(
            id=r["id"],
            character_name=r["character_name"],
            character_id=r["character_id"],
            user_id=r["user_id"] if "user_id" in r.keys() else None,
            batch_number=r["batch_number"] if "batch_number" in r.keys() else None,
            rating=r["rating"] if "rating" in r.keys() and r["rating"] else "sfw",
            status=r["status"],
            progress_current=r["progress_current"],
            progress_total=r["progress_total"],
            progress_message=r["progress_message"],
            result_count=r["result_count"],
            error_message=r["error_message"],
            created_at=str(r["created_at"]),
            updated_at=str(r["updated_at"])
        )
        for r in rows
    ]

@router.get("/{task_id}", response_model=TaskOut)
async def get_task(
    task_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    conn = get_connection()
    row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Task not found")

    if current_user["role"] != "admin" and row["user_id"] != current_user["id"]:
        raise HTTPException(status_code=404, detail="Task not found")

    return TaskOut(
        id=row["id"],
        character_name=row["character_name"],
        character_id=row["character_id"],
        user_id=row["user_id"] if "user_id" in row.keys() else None,
        batch_number=row["batch_number"] if "batch_number" in row.keys() else None,
        rating=row["rating"] if "rating" in row.keys() and row["rating"] else "sfw",
        status=row["status"],
        progress_current=row["progress_current"],
        progress_total=row["progress_total"],
        progress_message=row["progress_message"],
        result_count=row["result_count"],
        error_message=row["error_message"],
        created_at=str(row["created_at"]),
        updated_at=str(row["updated_at"])
    )

def _verify_task_ownership(task_id: str, current_user: Dict[str, Any]):
    conn = get_connection()
    row = conn.execute("SELECT user_id FROM tasks WHERE id = ?", (task_id,)).fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Task not found")
    if current_user["role"] != "admin" and row["user_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="无权操作该任务")

@router.post("/{task_id}/pause")
async def pause_task(
    task_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    _verify_task_ownership(task_id, current_user)
    ok = task_manager.pause_task(task_id)
    if not ok:
        raise HTTPException(status_code=400, detail="Task cannot be paused")
    return {"status": "success", "message": "Task paused"}

@router.post("/{task_id}/resume")
async def resume_task(
    task_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    _verify_task_ownership(task_id, current_user)
    ok = task_manager.resume_task(task_id)
    if not ok:
        raise HTTPException(status_code=400, detail="Task cannot be resumed")
    return {"status": "success", "message": "Task resumed"}

@router.post("/{task_id}/cancel")
async def cancel_task(
    task_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    _verify_task_ownership(task_id, current_user)
    ok = task_manager.cancel_task(task_id)
    if not ok:
        raise HTTPException(status_code=400, detail="Task cannot be cancelled")
    return {"status": "success", "message": "Task cancelled"}

@router.delete("/{task_id}")
async def delete_task(
    task_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    _verify_task_ownership(task_id, current_user)
    task_manager.cancel_task(task_id)
    conn = get_connection()
    conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    conn.commit()
    conn.close()
    return {"status": "success", "message": "Task record removed"}

@router.delete("")
async def clear_finished_tasks(
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    conn = get_connection()
    conn.execute("DELETE FROM tasks WHERE user_id = ? AND status IN ('completed', 'cancelled', 'failed', 'empty')", (current_user["id"],))
    conn.commit()
    conn.close()
    return {"status": "success", "message": "All finished tasks cleared"}

# admin_routes.py
import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from database import get_session
from models import User, UserRole
from security import get_current_user, require_admin
from typing import List

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/users")
def list_all_users(
    session: Session = Depends(get_session),
    current_admin: User = Depends(require_admin)
):
    """Return all users (admin only)."""
    users = session.exec(select(User)).all()
    result = []
    for user in users:
        result.append({
            "id": str(user.id),      # convert UUID to string for JSON
            "email": user.email,
            "phone": user.phone,
            "role": user.role,
            "is_active": user.is_active,
            "is_verified": user.is_verified,
            "created_at": user.created_at
        })
    return result


@router.get("/users/{user_id}")
def get_user_detail(
    user_id: str,
    session: Session = Depends(get_session),
    current_admin: User = Depends(require_admin)
):
    """View a specific user's full profile and data."""
    user_uuid = uuid.UUID(user_id)
    user = session.get(User, user_uuid)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    profile = user.profile
    return {
        "id": str(user.id),
        "email": user.email,
        "phone": user.phone,
        "role": user.role,
        "is_active": user.is_active,
        "is_verified": user.is_verified,
        "profile": profile,
        "daily_logs_count": len(user.daily_logs),
        "weight_logs_count": len(user.weight_logs),
    }


@router.put("/users/{user_id}/ban")
def toggle_user_ban(
    user_id: str,
    session: Session = Depends(get_session),
    current_admin: User = Depends(require_admin)
):
    """Ban or unban a user (toggle is_active)."""
    user_uuid = uuid.UUID(user_id)
    user = session.get(User, user_uuid)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == current_admin.id:
        raise HTTPException(status_code=400, detail="Cannot ban yourself")
    user.is_active = not user.is_active
    session.add(user)
    session.commit()
    return {"message": f"User {'banned' if not user.is_active else 'unbanned'} successfully"}


@router.put("/users/{user_id}/role")
def change_user_role(
    user_id: str,
    role: UserRole,
    session: Session = Depends(get_session),
    current_admin: User = Depends(require_admin)
):
    """Promote/demote a user (admin <-> user)."""
    user_uuid = uuid.UUID(user_id)
    user = session.get(User, user_uuid)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.role = role
    session.add(user)
    session.commit()
    return {"message": f"User role updated to {role.value}"}
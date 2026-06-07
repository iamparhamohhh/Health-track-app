# profile_routes.py
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from database import get_session
from models import User, UserProfile, PrivacyLevel
from security import get_current_user
from pydantic import BaseModel
from typing import Optional
from datetime import date

router = APIRouter(prefix="/profile", tags=["Profile"])


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    birth_date: Optional[date] = None
    gender: Optional[str] = None
    height_cm: Optional[float] = None
    activity_level: Optional[str] = None
    medical_conditions: Optional[str] = None


class PrivacyUpdate(BaseModel):
    privacy_level: PrivacyLevel


@router.get("/")
def get_profile(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    profile = session.exec(
        select(UserProfile).where(UserProfile.user_id == current_user.id)
    ).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    # Join with user email
    return {
        "email": current_user.email,
        "phone": current_user.phone,
        "is_verified": current_user.is_verified,
        "profile": profile
    }


@router.put("/")
def update_profile(
    data: ProfileUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    profile = session.exec(
        select(UserProfile).where(UserProfile.user_id == current_user.id)
    ).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    update_dict = data.dict(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(profile, key, value)
    session.add(profile)
    session.commit()
    session.refresh(profile)
    return {"message": "Profile updated", "profile": profile}


@router.put("/privacy")
def update_privacy(
    data: PrivacyUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    profile = session.exec(
        select(UserProfile).where(UserProfile.user_id == current_user.id)
    ).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    profile.privacy_level = data.privacy_level
    session.add(profile)
    session.commit()
    return {"message": "Privacy updated", "privacy_level": profile.privacy_level}
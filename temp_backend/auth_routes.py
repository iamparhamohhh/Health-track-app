# auth_routes.py
import uuid
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, HTTPException, Depends, status
from sqlmodel import Session, select
from database import get_session
from models import User, UserRegister, UserLogin, UserProfile, RefreshToken
from security import (
    hash_password, verify_password, create_access_token,
    create_refresh_token, decode_token, hash_token,
    verify_token_hash, is_password_strong, get_current_user
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(data: UserRegister, session: Session = Depends(get_session)):
    # Check existing email
    if session.exec(select(User).where(User.email == data.email)).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    if not is_password_strong(data.password):
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 8 chars, include upper, lower, and a digit"
        )

    # Create user
    user = User(
        email=data.email,
        phone=data.phone if hasattr(data, 'phone') else None,
        password_hash=hash_password(data.password)
    )
    session.add(user)
    session.commit()
    session.refresh(user)

    # Create empty profile
    profile = UserProfile(user_id=user.id)
    session.add(profile)
    session.commit()

    # (Placeholder) Send verification email/SMS – skipped for now
    return {"user_id": str(user.id), "message": "Registration successful"}


@router.post("/login")
def login(data: UserLogin, session: Session = Depends(get_session)):
    # Identify by email or phone
    if "@" in data.email:
        user = session.exec(select(User).where(User.email == data.email)).first()
    else:
        user = session.exec(select(User).where(User.phone == data.email)).first()

    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is inactive")

    # Create tokens
    access_token = create_access_token(str(user.id))
    refresh_token_str = create_refresh_token(str(user.id))

    # Store hashed refresh token
    token_hash = hash_token(refresh_token_str)
    refresh_record = RefreshToken(
        user_id=user.id,
        token_hash=token_hash,
        expires_at=(datetime.now(timezone.utc) + timedelta(days=7)).isoformat()
    )
    session.add(refresh_record)
    session.commit()

    return {
        "access_token": access_token,
        "refresh_token": refresh_token_str,
        "token_type": "bearer"
    }


@router.post("/refresh")
def refresh_token(data: dict, session: Session = Depends(get_session)):
    refresh_token_str = data.get("refresh_token")
    if not refresh_token_str:
        raise HTTPException(status_code=400, detail="refresh_token required")

    payload = decode_token(refresh_token_str)
    if payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid token type")

    # Convert string to UUID for querying
    user_id = uuid.UUID(payload["user_id"])
    tokens = session.exec(
        select(RefreshToken).where(
            RefreshToken.user_id == user_id,
            RefreshToken.revoked == False
        )
    ).all()

    for token_record in tokens:
        if verify_token_hash(refresh_token_str, token_record.token_hash):
            # Check expiration
            if datetime.fromisoformat(token_record.expires_at) < datetime.now(timezone.utc):
                raise HTTPException(status_code=401, detail="Refresh token expired")
            # Issue new access token – pass string, not UUID
            new_access = create_access_token(str(user_id))
            return {"access_token": new_access}

    raise HTTPException(status_code=401, detail="Invalid refresh token")


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(data: dict, session: Session = Depends(get_session)):
    refresh_token_str = data.get("refresh_token")
    if not refresh_token_str:
        raise HTTPException(status_code=400, detail="refresh_token required")

    payload = decode_token(refresh_token_str)
    if payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid token type")

    user_id = uuid.UUID(payload["user_id"])
    tokens = session.exec(
        select(RefreshToken).where(
            RefreshToken.user_id == user_id,
            RefreshToken.revoked == False
        )
    ).all()

    for token_record in tokens:
        if verify_token_hash(refresh_token_str, token_record.token_hash):
            token_record.revoked = True
            session.add(token_record)
            session.commit()
            return

    raise HTTPException(status_code=401, detail="Refresh token not found")


@router.post("/verify-email")
def verify_email(token: str, session: Session = Depends(get_session)):
    # Dummy verification: token = user.id for simplicity
    try:
        user_id = uuid.UUID(token)
        user = session.get(User, user_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid verification token")
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_verified = True
    session.add(user)
    session.commit()
    return {"message": "Email verified"}
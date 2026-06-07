# weight_routes.py
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlmodel import Session, select, func
from database import get_session
from models import WeightLog, User
from security import get_current_user
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/weight", tags=["Weight"])


class WeightUpsert(BaseModel):
    weight_kg: float
    measured_at: date
    note: Optional[str] = None


@router.post("/", status_code=status.HTTP_201_CREATED)
def upsert_weight(
    data: WeightUpsert,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    existing = session.exec(
        select(WeightLog).where(
            WeightLog.user_id == current_user.id,
            WeightLog.measured_at == data.measured_at
        )
    ).first()
    if existing:
        existing.weight_kg = data.weight_kg
        existing.note = data.note
        session.add(existing)
        session.commit()
        session.refresh(existing)
        return existing
    else:
        weight = WeightLog(user_id=current_user.id, **data.dict())
        session.add(weight)
        session.commit()
        session.refresh(weight)
        return weight


@router.get("/history")
def weight_history(
    start_date: date = Query(None),
    end_date: date = Query(None),
    limit: int = Query(30),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    query = select(WeightLog).where(WeightLog.user_id == current_user.id)
    if start_date:
        query = query.where(WeightLog.measured_at >= start_date)
    if end_date:
        query = query.where(WeightLog.measured_at <= end_date)
    query = query.order_by(WeightLog.measured_at.asc()).limit(limit)
    return session.exec(query).all()
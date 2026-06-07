# logs_routes.py
from datetime import date
import uuid
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlmodel import Session, select, func
from database import get_session
from models import (
    DailyLog, ExerciseEntry, NutritionEntry, User,
    Mood, SleepQuality, ExerciseIntensity, MealType, get_now_jalali
)
from security import get_current_user
from pydantic import BaseModel
from typing import Optional, List

router = APIRouter(prefix="/logs", tags=["Daily Logs"])


# ---------- Request schemas ----------
class DailyLogCreate(BaseModel):
    log_date: date
    water_intake_glasses: Optional[int] = None
    mood: Optional[Mood] = None
    sleep_hours: Optional[float] = None
    sleep_quality: Optional[SleepQuality] = None
    notes: Optional[str] = None

class DailyLogUpdate(BaseModel):
    water_intake_glasses: Optional[int] = None
    mood: Optional[Mood] = None
    sleep_hours: Optional[float] = None
    sleep_quality: Optional[SleepQuality] = None
    notes: Optional[str] = None

class ExerciseCreate(BaseModel):
    exercise_type: str
    duration_minutes: int
    calories_burned: Optional[float] = None
    intensity: Optional[ExerciseIntensity] = None

class NutritionCreate(BaseModel):
    meal_type: MealType
    description: Optional[str] = None
    calories: float
    protein_g: Optional[float] = None
    carbs_g: Optional[float] = None
    fat_g: Optional[float] = None


# ---------- Daily Logs ----------
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_daily_log(
    data: DailyLogCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    existing = session.exec(
        select(DailyLog).where(
            DailyLog.user_id == current_user.id,
            DailyLog.log_date == data.log_date
        )
    ).first()
    if existing:
        raise HTTPException(status_code=409, detail="A log already exists for this date")

    log = DailyLog(user_id=current_user.id, **data.dict())
    session.add(log)
    session.commit()
    session.refresh(log)
    return log

@router.get("/range")
def get_logs_range(
    start_date: date = Query(...),
    end_date: date = Query(...),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    logs = session.exec(
        select(DailyLog)
        .where(
            DailyLog.user_id == current_user.id,
            DailyLog.log_date >= start_date,
            DailyLog.log_date <= end_date
        )
        .order_by(DailyLog.log_date)
    ).all()
    # Return without nested entries for performance
    return logs

@router.put("/{log_date}")
def update_daily_log(
    log_date: date,
    data: DailyLogUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    log = session.exec(
        select(DailyLog).where(
            DailyLog.user_id == current_user.id,
            DailyLog.log_date == log_date
        )
    ).first()
    if not log:
        raise HTTPException(status_code=404, detail="Log not found")

    update_dict = data.dict(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(log, key, value)
    log.updated_at = get_now_jalali()
    session.add(log)
    session.commit()
    session.refresh(log)
    return log


@router.get("/{log_date}")
def get_log(
    log_date: date,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    log = session.exec(
        select(DailyLog).where(
            DailyLog.user_id == current_user.id,
            DailyLog.log_date == log_date
        )
    ).first()
    if not log:
        raise HTTPException(status_code=404, detail="Log not found")
    return {
        "id": log.id,
        "log_date": log.log_date,
        "mood": log.mood,
        "sleep_hours": log.sleep_hours,
        "water_intake_glasses": log.water_intake_glasses,
        "exercises": log.exercises,
        "meals": log.meals
    }





# ---------- Exercise sub-routes ----------
exercise_router = APIRouter()


@exercise_router.post("/", status_code=status.HTTP_201_CREATED)
def add_exercise(
    log_date: date,
    data: ExerciseCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    # Resolve or auto-create daily log
    log = session.exec(
        select(DailyLog).where(
            DailyLog.user_id == current_user.id,
            DailyLog.log_date == log_date
        )
    ).first()
    if not log:
        log = DailyLog(user_id=current_user.id, log_date=log_date)
        session.add(log)
        session.commit()
        session.refresh(log)

    exercise = ExerciseEntry(
        daily_log_id=log.id,
        user_id=current_user.id,
        **data.dict()
    )
    session.add(exercise)
    session.commit()
    session.refresh(exercise)
    return exercise


@exercise_router.get("/")
def get_exercises(
    log_date: date,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    log = session.exec(
        select(DailyLog).where(
            DailyLog.user_id == current_user.id,
            DailyLog.log_date == log_date
        )
    ).first()
    if not log:
        raise HTTPException(status_code=404, detail="Log not found")
    return log.exercises


@exercise_router.delete("/{entry_id}")
def delete_exercise(
    log_date: date,
    entry_id: str,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    entry_uuid = uuid.UUID(entry_id)
    exercise = session.get(ExerciseEntry, entry_uuid)
    if not exercise or exercise.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Exercise entry not found")
    session.delete(exercise)
    session.commit()
    return {"message": "Deleted"}


# Mount under /{log_date}/exercises
router.include_router(exercise_router, prefix="/{log_date}/exercises")


# ---------- Nutrition sub-routes ----------
nutrition_router = APIRouter()


@nutrition_router.post("/", status_code=status.HTTP_201_CREATED)
def add_meal(
    log_date: date,
    data: NutritionCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    log = session.exec(
        select(DailyLog).where(
            DailyLog.user_id == current_user.id,
            DailyLog.log_date == log_date
        )
    ).first()
    if not log:
        log = DailyLog(user_id=current_user.id, log_date=log_date)
        session.add(log)
        session.commit()
        session.refresh(log)

    meal = NutritionEntry(
        daily_log_id=log.id,
        user_id=current_user.id,
        **data.dict()
    )
    session.add(meal)
    session.commit()
    session.refresh(meal)
    return meal


@nutrition_router.get("/")
def get_meals(
    log_date: date,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    log = session.exec(
        select(DailyLog).where(
            DailyLog.user_id == current_user.id,
            DailyLog.log_date == log_date
        )
    ).first()
    if not log:
        raise HTTPException(status_code=404, detail="Log not found")
    total_cals = sum(m.calories for m in log.meals) if log.meals else 0
    return {"meals": log.meals, "total_calories": total_cals}


@nutrition_router.delete("/{entry_id}")
def delete_meal(
    log_date: date,
    entry_id: str,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    entry_uuid = uuid.UUID(entry_id)
    meal = session.get(NutritionEntry, entry_uuid)
    if not meal or meal.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Meal entry not found")
    session.delete(meal)
    session.commit()
    return {"message": "Deleted"}


router.include_router(nutrition_router, prefix="/{log_date}/nutrition")
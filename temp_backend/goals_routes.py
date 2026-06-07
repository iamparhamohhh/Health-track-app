# goals_routes.py
from datetime import date, datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select, func
from database import get_session
from models import (
    HealthGoal, User, DailyLog, WeightLog, ExerciseEntry,
    NutritionEntry, GoalType, get_now_jalali
)
from security import get_current_user
from pydantic import BaseModel
from typing import Optional
import uuid

router = APIRouter(prefix="/goals", tags=["Goals"])


class GoalCreate(BaseModel):
    goal_type: GoalType
    target_value: float
    unit: str
    start_date: date
    end_date: Optional[date] = None

class GoalUpdate(BaseModel):
    target_value: Optional[float] = None
    unit: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    is_active: Optional[bool] = None


def get_goal_or_404(goal_id: str, user: User, session: Session) -> HealthGoal:
    """Fetch goal by string ID, converting to UUID for the query."""
    goal_uuid = uuid.UUID(goal_id)
    goal = session.get(HealthGoal, goal_uuid)
    if not goal or goal.user_id != user.id:
        raise HTTPException(status_code=404, detail="Goal not found")
    return goal


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_goal(
    data: GoalCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    # Deactivate any existing active goal of the same type
    active_goals = session.exec(
        select(HealthGoal).where(
            HealthGoal.user_id == current_user.id,
            HealthGoal.goal_type == data.goal_type,
            HealthGoal.is_active == True
        )
    ).all()
    for goal in active_goals:
        goal.is_active = False
        session.add(goal)

    new_goal = HealthGoal(user_id=current_user.id, **data.model_dump())
    session.add(new_goal)
    session.commit()
    session.refresh(new_goal)
    return new_goal


@router.get("/")
def get_active_goals(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    return session.exec(
        select(HealthGoal).where(
            HealthGoal.user_id == current_user.id,
            HealthGoal.is_active == True
        )
    ).all()


@router.get("/{goal_id}/progress")
def goal_progress(
    goal_id: str,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    goal = get_goal_or_404(goal_id, current_user, session)
    today = date.today()

    current_value = 0.0
    target = goal.target_value
    progress_percent = 0.0

    if goal.goal_type in (GoalType.WEIGHT_LOSS, GoalType.WEIGHT_GAIN):
        initial_entry = session.exec(
            select(WeightLog)
            .where(
                WeightLog.user_id == current_user.id,
                WeightLog.measured_at >= goal.start_date
            )
            .order_by(WeightLog.measured_at.asc())
        ).first()
        latest = session.exec(
            select(WeightLog)
            .where(
                WeightLog.user_id == current_user.id,
                WeightLog.measured_at >= goal.start_date,
                WeightLog.measured_at <= today
            )
            .order_by(WeightLog.measured_at.desc())
        ).first()

        if initial_entry and latest:
            initial_weight = initial_entry.weight_kg
            current_weight = latest.weight_kg
            if goal.goal_type == GoalType.WEIGHT_LOSS:
                total_to_lose = initial_weight - target
                lost_so_far = initial_weight - current_weight
                current_value = current_weight
                progress_percent = round((lost_so_far / total_to_lose) * 100, 2) if total_to_lose > 0 else 0.0
            else:  # WEIGHT_GAIN
                total_to_gain = target - initial_weight
                gained_so_far = current_weight - initial_weight
                current_value = current_weight
                progress_percent = round((gained_so_far / total_to_gain) * 100, 2) if total_to_gain > 0 else 0.0
        else:
            current_value = 0.0

        days_remaining = (goal.end_date - today).days if goal.end_date else None
        return {
            "goal": goal,
            "current_value": current_value,
            "target_value": target,
            "progress_percent": progress_percent,
            "days_remaining": days_remaining
        }

    elif goal.goal_type == GoalType.STEPS:
        current_value = 0

    elif goal.goal_type == GoalType.CALORIES:
        today_log = session.exec(
            select(DailyLog).where(
                DailyLog.user_id == current_user.id,
                DailyLog.log_date == today
            )
        ).first()
        if today_log:
            current_value = sum(m.calories for m in today_log.meals)

    elif goal.goal_type == GoalType.SLEEP:
        result = session.exec(
            select(func.avg(DailyLog.sleep_hours))
            .where(
                DailyLog.user_id == current_user.id,
                DailyLog.log_date >= today - timedelta(days=6),
                DailyLog.log_date <= today
            )
        ).one()
        if result:
            current_value = result

    elif goal.goal_type == GoalType.WATER:
        today_log = session.exec(
            select(DailyLog).where(
                DailyLog.user_id == current_user.id,
                DailyLog.log_date == today
            )
        ).first()
        if today_log and today_log.water_intake_glasses:
            current_value = today_log.water_intake_glasses

    elif goal.goal_type == GoalType.EXERCISE:
        today_log = session.exec(
            select(DailyLog).where(
                DailyLog.user_id == current_user.id,
                DailyLog.log_date == today
            )
        ).first()
        if today_log:
            current_value = sum(e.duration_minutes for e in today_log.exercises)

    # For non-weight goals, compute progress percent with the default formula
    progress_percent = round((current_value / target * 100), 2) if target != 0 else 0
    days_remaining = (goal.end_date - today).days if goal.end_date else None

    return {
        "goal": goal,
        "current_value": current_value,
        "target_value": target,
        "progress_percent": progress_percent,
        "days_remaining": days_remaining
    }
    
    
@router.put("/{goal_id}")
def update_goal(
    goal_id: str,
    data: GoalUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    goal = get_goal_or_404(goal_id, current_user, session)
    update_dict = data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(goal, key, value)
    session.add(goal)
    session.commit()
    session.refresh(goal)
    return goal


@router.delete("/{goal_id}")
def delete_goal(
    goal_id: str,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    goal = get_goal_or_404(goal_id, current_user, session)
    goal.is_active = False
    session.add(goal)
    session.commit()
    return {"message": "Goal deactivated"}
# models.py
import uuid
from datetime import date, time
from typing import Optional, List
from enum import Enum

from sqlalchemy import String, Enum as SAEnum, UniqueConstraint, Uuid as UuidType, ForeignKey
from sqlmodel import SQLModel, Field, Relationship, Column

from jdatetime import datetime as jdatetime


# ---------- Jalali timestamp helper ----------
def get_now_jalali() -> str:
    """Return current Jalali datetime as string (YYYY/MM/DD HH:MM:SS)."""
    return jdatetime.now().strftime("%Y/%m/%d %H:%M:%S")


# ---------- Enums ----------
class UserRole(str, Enum):
    USER = "user"
    ADMIN = "admin"


class Gender(str, Enum):
    MALE = "male"
    FEMALE = "female"
    OTHER = "other"


class ActivityLevel(str, Enum):
    SEDENTARY = "sedentary"
    LIGHT = "light"
    MODERATE = "moderate"
    ACTIVE = "active"
    VERY_ACTIVE = "very_active"


class PrivacyLevel(str, Enum):
    PRIVATE = "private"
    PUBLIC = "public"


class Mood(str, Enum):
    GREAT = "great"
    GOOD = "good"
    NEUTRAL = "neutral"
    STRESSED = "stressed"
    SAD = "sad"


class SleepQuality(str, Enum):
    POOR = "poor"
    FAIR = "fair"
    GOOD = "good"
    EXCELLENT = "excellent"


class ExerciseIntensity(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class MealType(str, Enum):
    BREAKFAST = "breakfast"
    LUNCH = "lunch"
    DINNER = "dinner"
    SNACK = "snack"


class GoalType(str, Enum):
    WEIGHT_LOSS = "weight_loss"
    WEIGHT_GAIN = "weight_gain"
    STEPS = "steps"
    CALORIES = "calories"
    SLEEP = "sleep"
    WATER = "water"
    EXERCISE = "exercise"


# ---------- Tables ----------
class User(SQLModel, table=True):
    __tablename__ = "users"

    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        sa_column=Column(UuidType, primary_key=True, default=uuid.uuid4)
    )
    email: str = Field(sa_column=Column(String(255), unique=True, nullable=False))
    phone: Optional[str] = Field(default=None, sa_column=Column(String(20), unique=True))
    password_hash: str = Field(sa_column=Column(String(255), nullable=False))
    role: UserRole = Field(
        default=UserRole.USER,
        sa_column=Column(SAEnum(UserRole, name="user_role_enum"), nullable=False, default=UserRole.USER)
    )
    is_active: bool = Field(default=True)
    is_verified: bool = Field(default=False)
    created_at: str = Field(default_factory=get_now_jalali)
    updated_at: str = Field(default_factory=get_now_jalali)

    # Relationships
    profile: Optional["UserProfile"] = Relationship(back_populates="user", sa_relationship_kwargs={"uselist": False})
    daily_logs: List["DailyLog"] = Relationship(back_populates="user")
    weight_logs: List["WeightLog"] = Relationship(back_populates="user")
    health_goals: List["HealthGoal"] = Relationship(back_populates="user")
    refresh_tokens: List["RefreshToken"] = Relationship(back_populates="user")


class UserProfile(SQLModel, table=True):
    __tablename__ = "user_profiles"

    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        sa_column=Column(UuidType, primary_key=True, default=uuid.uuid4)
    )
    user_id: uuid.UUID = Field(
        sa_column=Column(UuidType, ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    )
    full_name: Optional[str] = Field(default=None, sa_column=Column(String(100)))
    birth_date: Optional[date] = None
    gender: Optional[Gender] = Field(
        default=None,
        sa_column=Column(SAEnum(Gender, name="gender_enum"))
    )
    height_cm: Optional[float] = None
    initial_weight_kg: Optional[float] = None
    activity_level: ActivityLevel = Field(
        default=ActivityLevel.SEDENTARY,
        sa_column=Column(SAEnum(ActivityLevel, name="activity_level_enum"), default=ActivityLevel.SEDENTARY)
    )
    medical_conditions: Optional[str] = Field(default=None, sa_column=Column(String, nullable=True))
    privacy_level: PrivacyLevel = Field(
        default=PrivacyLevel.PRIVATE,
        sa_column=Column(SAEnum(PrivacyLevel, name="privacy_level_enum"), default=PrivacyLevel.PRIVATE)
    )
    updated_at: str = Field(default_factory=get_now_jalali)

    # Relationship back to user
    user: User = Relationship(back_populates="profile")


class DailyLog(SQLModel, table=True):
    __tablename__ = "daily_logs"
    __table_args__ = (UniqueConstraint("user_id", "log_date"),)

    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        sa_column=Column(UuidType, primary_key=True, default=uuid.uuid4)
    )
    user_id: uuid.UUID = Field(
        sa_column=Column(UuidType, ForeignKey("users.id", ondelete="CASCADE"))
    )
    log_date: date
    water_intake_glasses: Optional[int] = None
    mood: Optional[Mood] = Field(
        default=None,
        sa_column=Column(SAEnum(Mood, name="mood_enum"))
    )
    sleep_hours: Optional[float] = None
    sleep_quality: Optional[SleepQuality] = Field(
        default=None,
        sa_column=Column(SAEnum(SleepQuality, name="sleep_quality_enum"))
    )
    notes: Optional[str] = None
    created_at: str = Field(default_factory=get_now_jalali)
    updated_at: str = Field(default_factory=get_now_jalali)

    # Relationships
    user: User = Relationship(back_populates="daily_logs")
    exercises: List["ExerciseEntry"] = Relationship(back_populates="daily_log")
    meals: List["NutritionEntry"] = Relationship(back_populates="daily_log")


class ExerciseEntry(SQLModel, table=True):
    __tablename__ = "exercise_entries"

    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        sa_column=Column(UuidType, primary_key=True, default=uuid.uuid4)
    )
    daily_log_id: uuid.UUID = Field(
        sa_column=Column(UuidType, ForeignKey("daily_logs.id", ondelete="CASCADE"))
    )
    user_id: uuid.UUID = Field(
        sa_column=Column(UuidType, ForeignKey("users.id"))
    )
    exercise_type: str = Field(sa_column=Column(String(100), nullable=False))
    duration_minutes: int = Field(ge=0)
    calories_burned: Optional[float] = None
    intensity: Optional[ExerciseIntensity] = Field(
        default=None,
        sa_column=Column(SAEnum(ExerciseIntensity, name="intensity_enum"))
    )
    logged_at: str = Field(default_factory=get_now_jalali)

    # Relationships
    daily_log: DailyLog = Relationship(back_populates="exercises")


class NutritionEntry(SQLModel, table=True):
    __tablename__ = "nutrition_entries"

    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        sa_column=Column(UuidType, primary_key=True, default=uuid.uuid4)
    )
    daily_log_id: uuid.UUID = Field(
        sa_column=Column(UuidType, ForeignKey("daily_logs.id", ondelete="CASCADE"))
    )
    user_id: uuid.UUID = Field(
        sa_column=Column(UuidType, ForeignKey("users.id"))
    )
    meal_type: MealType = Field(
        sa_column=Column(SAEnum(MealType, name="meal_type_enum"), nullable=False)
    )
    description: Optional[str] = None
    calories: float = Field(ge=0)
    protein_g: Optional[float] = None
    carbs_g: Optional[float] = None
    fat_g: Optional[float] = None
    logged_at: str = Field(default_factory=get_now_jalali)

    # Relationships
    daily_log: DailyLog = Relationship(back_populates="meals")


class WeightLog(SQLModel, table=True):
    __tablename__ = "weight_logs"
    __table_args__ = (UniqueConstraint("user_id", "measured_at"),)

    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        sa_column=Column(UuidType, primary_key=True, default=uuid.uuid4)
    )
    user_id: uuid.UUID = Field(
        sa_column=Column(UuidType, ForeignKey("users.id", ondelete="CASCADE"))
    )
    weight_kg: float = Field(gt=0)
    measured_at: date
    note: Optional[str] = None

    # Relationship
    user: User = Relationship(back_populates="weight_logs")


class HealthGoal(SQLModel, table=True):
    __tablename__ = "health_goals"

    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        sa_column=Column(UuidType, primary_key=True, default=uuid.uuid4)
    )
    user_id: uuid.UUID = Field(
        sa_column=Column(UuidType, ForeignKey("users.id", ondelete="CASCADE"))
    )
    goal_type: GoalType = Field(
        sa_column=Column(SAEnum(GoalType, name="goal_type_enum"), nullable=False)
    )
    target_value: float
    unit: str = Field(sa_column=Column(String(30), nullable=False))
    start_date: date
    end_date: Optional[date] = None
    is_active: bool = Field(default=True)
    created_at: str = Field(default_factory=get_now_jalali)

    # Relationship
    user: User = Relationship(back_populates="health_goals")


class RefreshToken(SQLModel, table=True):
    __tablename__ = "refresh_tokens"

    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        sa_column=Column(UuidType, primary_key=True, default=uuid.uuid4)
    )
    user_id: uuid.UUID = Field(
        sa_column=Column(UuidType, ForeignKey("users.id", ondelete="CASCADE"))
    )
    token_hash: str = Field(sa_column=Column(String(255), nullable=False))
    expires_at: str = Field()  # store as Jalali string or UTC ISO – we'll use string
    revoked: bool = Field(default=False)
    created_at: str = Field(default_factory=get_now_jalali)

    # Relationship
    user: User = Relationship(back_populates="refresh_tokens")


# ---------- Pydantic models for auth ----------
class UserRegister(SQLModel):
    email: str
    password: str

class UserLogin(SQLModel):
    email: str
    password: str
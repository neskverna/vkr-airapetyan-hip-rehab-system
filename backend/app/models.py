from datetime import date, datetime
from typing import Optional

from sqlalchemy import (
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class User(Base):
    """Пользователь. Вход — по номеру телефона, сессия — по токену."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    phone: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    token: Mapped[Optional[str]] = mapped_column(String(64), unique=True, index=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    profile: Mapped[Optional["Profile"]] = relationship(
        back_populates="user", uselist=False, cascade="all, delete-orphan"
    )


class Profile(Base):
    """Ответы анкеты — по ним персонализируются план, советы и материалы."""

    __tablename__ = "profiles"

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    gender: Mapped[str] = mapped_column(String(10), default="Женский")
    age: Mapped[int] = mapped_column(Integer, default=67)
    height: Mapped[int] = mapped_column(Integer, default=168)
    weight: Mapped[int] = mapped_column(Integer, default=78)
    activity: Mapped[str] = mapped_column(String(20), default="Малоподвижный")
    side: Mapped[str] = mapped_column(String(10), default="Правая")
    household: Mapped[str] = mapped_column(String(10), default="С семьей")
    stairs: Mapped[str] = mapped_column(String(5), default="Да")
    bath: Mapped[str] = mapped_column(String(10), default="Ванна")
    stage: Mapped[str] = mapped_column(String(10), default="post")
    surgery_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    caregiver_name: Mapped[Optional[str]] = mapped_column(String(80), nullable=True)
    caregiver_phone: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    user: Mapped[User] = relationship(back_populates="profile")

    __table_args__ = (
        CheckConstraint("age BETWEEN 18 AND 110", name="check_age_range"),
        CheckConstraint("height BETWEEN 120 AND 220", name="check_height_range"),
        CheckConstraint("weight BETWEEN 30 AND 250", name="check_weight_range"),
        CheckConstraint("stage IN ('pre', 'hospital', 'post')", name="check_stage"),
    )


class Check(Base):
    """Отметка «выполнено» в одном из списков.

    list_name: today (фокус на сегодня), rehab (упражнения), prep (подготовка дома).
    day: дата для ежедневных списков; для подготовки дома — NULL (отметка навсегда).
    """

    __tablename__ = "checks"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    list_name: Mapped[str] = mapped_column(String(10), nullable=False)
    item_key: Mapped[str] = mapped_column(String(40), nullable=False)
    day: Mapped[Optional[date]] = mapped_column(Date, nullable=True)

    __table_args__ = (
        UniqueConstraint("user_id", "list_name", "item_key", "day", name="uq_check"),
    )


class Material(Base):
    """Материал библиотеки. condition_* — при каком ответе анкеты он показывается."""

    __tablename__ = "materials"

    id: Mapped[str] = mapped_column(String(20), primary_key=True)
    category: Mapped[str] = mapped_column(String(20), nullable=False)
    kind: Mapped[str] = mapped_column(String(10), nullable=False)  # Видео / Статья / Чек-лист
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    duration: Mapped[str] = mapped_column(String(20), nullable=False)
    icon: Mapped[str] = mapped_column(String(10), nullable=False)
    color: Mapped[str] = mapped_column(String(60), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    why: Mapped[str] = mapped_column(String(120), nullable=False)
    condition_field: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    condition_value: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0)


class CheckIn(Base):
    """Дневник самочувствия: уровень боли и настроение."""

    __tablename__ = "checkins"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    pain: Mapped[int] = mapped_column(Integer, nullable=False)
    mood: Mapped[int] = mapped_column(Integer, nullable=False)
    note: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    __table_args__ = (
        CheckConstraint("pain BETWEEN 0 AND 10", name="check_pain_range"),
        CheckConstraint("mood BETWEEN 1 AND 5", name="check_mood_range"),
    )

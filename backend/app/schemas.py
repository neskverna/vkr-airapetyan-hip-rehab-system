from datetime import date, datetime, timezone
from typing import Literal, Optional

from pydantic import BaseModel, Field, field_validator

Stage = Literal["pre", "hospital", "post"]


def normalize_phone(value: str) -> str:
    """Приводит номер к виду +7XXXXXXXXXX. Принимает 8..., 7..., +7... и 10 цифр."""
    digits = "".join(ch for ch in value if ch.isdigit())
    if len(digits) == 11 and digits[0] in "78":
        digits = digits[1:]
    if len(digits) != 10:
        raise ValueError("Введите номер из 10 цифр после +7")
    return "+7" + digits


class LoginIn(BaseModel):
    phone: str
    name: str = Field(min_length=1, max_length=80)

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return normalize_phone(v)

    @field_validator("name")
    @classmethod
    def strip_name(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Укажите имя")
        return v


class UserOut(BaseModel):
    id: int
    name: str
    phone: str
    has_profile: bool


class LoginOut(BaseModel):
    token: str
    user: UserOut


class ProfileIn(BaseModel):
    gender: Literal["Женский", "Мужской"]
    age: int = Field(ge=18, le=110)
    height: int = Field(ge=120, le=220)
    weight: int = Field(ge=30, le=250)
    activity: Literal["Лежачий", "Малоподвижный", "Активный"]
    side: Literal["Правая", "Левая"]
    household: Literal["Один", "С семьей"]
    stairs: Literal["Да", "Нет"]
    bath: Literal["Ванна", "Душ"]
    stage: Stage
    surgery_date: Optional[date] = None
    caregiver_name: Optional[str] = Field(default=None, max_length=80)
    caregiver_phone: Optional[str] = None

    @field_validator("caregiver_phone")
    @classmethod
    def check_caregiver_phone(cls, v: Optional[str]) -> Optional[str]:
        if v is None or not v.strip():
            return None
        return normalize_phone(v)


class ProfileOut(ProfileIn):
    stage_label: str
    day_label: str
    message: str


class ChecklistItem(BaseModel):
    key: str
    title: Optional[str] = None
    text: str
    done: bool


class ChecklistOut(BaseModel):
    list_name: str
    day: Optional[date]
    items: list[ChecklistItem]
    done: int
    total: int


class MaterialOut(BaseModel):
    id: str
    category: str
    kind: str
    title: str
    duration: str
    icon: str
    color: str
    body: str
    why: str


class RoadmapStage(BaseModel):
    key: Stage
    label: str
    time: str
    icon: str
    todo: list[str]
    expect: str
    status: Literal["done", "now", "next"]


class RoadmapOut(BaseModel):
    current: Stage
    stages: list[RoadmapStage]


class CaregiverSection(BaseModel):
    key: str
    tab: str
    title: str
    steps: list[str]
    note: str


class CaregiverOut(BaseModel):
    caregiver_name: Optional[str]
    caregiver_phone: Optional[str]
    sections: list[CaregiverSection]


class CheckInIn(BaseModel):
    pain: int = Field(ge=0, le=10)
    mood: int = Field(ge=1, le=5)
    note: Optional[str] = Field(default=None, max_length=300)


class CheckInOut(BaseModel):
    id: int
    pain: int
    mood: int
    note: Optional[str]
    created_at: datetime
    model_config = {"from_attributes": True}

    @field_validator("created_at")
    @classmethod
    def as_utc(cls, v: datetime) -> datetime:
        # SQLite хранит время без часового пояса (в UTC) — помечаем его явно,
        # чтобы браузер перевёл время в местное
        return v.replace(tzinfo=timezone.utc) if v.tzinfo is None else v

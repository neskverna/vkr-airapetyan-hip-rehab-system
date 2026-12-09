import secrets
from contextlib import asynccontextmanager
from datetime import date
from typing import Literal, Optional

from fastapi import Depends, FastAPI, Header, HTTPException, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from app import content
from app.database import Base, SessionLocal, engine, get_db
from app.models import Check, CheckIn, Material, Profile, User
from app.schemas import (
    CaregiverOut,
    CheckInIn,
    CheckInOut,
    ChecklistOut,
    LoginIn,
    LoginOut,
    MaterialOut,
    ProfileIn,
    ProfileOut,
    RoadmapOut,
    UserOut,
)


def seed_materials() -> None:
    """Заполняет (и обновляет) библиотеку материалов при старте."""
    with SessionLocal() as db:
        for pos, item in enumerate(content.MATERIALS_SEED):
            fields = {"condition_field": None, "condition_value": None, **item, "position": pos}
            db.merge(Material(**fields))
        db.commit()


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Для учебного проекта создаём таблицы при старте (в реальном проекте — Alembic)
    Base.metadata.create_all(bind=engine)
    seed_materials()
    yield


app = FastAPI(
    title="Мой Шаг API",
    description="API сервиса сопровождения восстановления после эндопротезирования тазобедренного сустава",
    version="1.0.0",
    lifespan=lifespan,
)

# В Docker фронтенд ходит через прокси /api, CORS нужен только для прямых запросов в dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- Вспомогательное ----------

def current_user(authorization: Optional[str] = Header(default=None), db: Session = Depends(get_db)) -> User:
    """Достаёт пользователя по заголовку Authorization: Bearer <token>."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Требуется вход")
    user = db.scalar(select(User).where(User.token == authorization.removeprefix("Bearer ")))
    if user is None:
        raise HTTPException(status_code=401, detail="Сессия устарела, войдите снова")
    return user


def current_profile(user: User = Depends(current_user)) -> Profile:
    if user.profile is None:
        raise HTTPException(status_code=404, detail="Анкета ещё не заполнена")
    return user.profile


def user_out(user: User) -> UserOut:
    return UserOut(id=user.id, name=user.name, phone=user.phone, has_profile=user.profile is not None)


def profile_out(p: Profile) -> ProfileOut:
    data = ProfileIn.model_validate(p, from_attributes=True).model_dump()
    return ProfileOut(
        **data,
        stage_label=content.STAGE_LABEL[p.stage],
        day_label=content.day_label(p),
        message=content.STAGE_MESSAGE[p.stage],
    )


ListName = Literal["today", "rehab", "prep"]


def list_items(list_name: ListName, p: Profile) -> list[dict]:
    return content.today_tasks(p) if list_name == "today" else content.checklist(list_name, p)


def list_day(list_name: ListName) -> Optional[date]:
    # Подготовка дома отмечается один раз, остальные списки — ежедневные
    return None if list_name == "prep" else date.today()


def checks_query(user_id: int, list_name: str, day: Optional[date]):
    q = select(Check).where(Check.user_id == user_id, Check.list_name == list_name)
    return q.where(Check.day.is_(None)) if day is None else q.where(Check.day == day)


def checklist_out(db: Session, p: Profile, list_name: ListName) -> ChecklistOut:
    day = list_day(list_name)
    done_keys = {c.item_key for c in db.scalars(checks_query(p.user_id, list_name, day))}
    items = [{**i, "done": i["key"] in done_keys} for i in list_items(list_name, p)]
    return ChecklistOut(
        list_name=list_name,
        day=day,
        items=items,
        done=sum(i["done"] for i in items),
        total=len(items),
    )


def toggle_check(db: Session, p: Profile, list_name: ListName, key: str) -> ChecklistOut:
    if key not in {i["key"] for i in list_items(list_name, p)}:
        raise HTTPException(status_code=404, detail="Пункт не найден")
    day = list_day(list_name)
    existing = db.scalar(checks_query(p.user_id, list_name, day).where(Check.item_key == key))
    if existing:
        db.delete(existing)
    else:
        db.add(Check(user_id=p.user_id, list_name=list_name, item_key=key, day=day))
    db.commit()
    return checklist_out(db, p, list_name)


def personalized_materials(db: Session, p: Profile) -> list[MaterialOut]:
    result = []
    for m in db.scalars(select(Material).order_by(Material.position)):
        if m.condition_field and getattr(p, m.condition_field) != m.condition_value:
            continue
        words = {"side": content.side_gen(p), "side_acc": content.side_acc(p)}
        result.append(
            MaterialOut(
                id=m.id, category=m.category, kind=m.kind,
                title=m.title.format(**words), duration=m.duration,
                icon=m.icon, color=m.color, body=m.body, why=m.why.format(**words),
            )
        )
    return result


# ---------- Служебное ----------

@app.get("/")
def root():
    return {"message": "Мой Шаг API работает", "docs": "/docs"}


# ---------- Вход ----------

@app.post("/auth/login", response_model=LoginOut)
def login(payload: LoginIn, db: Session = Depends(get_db)):
    """Вход по номеру телефона. Если номера ещё нет — создаём пользователя."""
    user = db.scalar(select(User).where(User.phone == payload.phone))
    if user is None:
        user = User(phone=payload.phone, name=payload.name)
        db.add(user)
    else:
        user.name = payload.name
    # Один токен на пользователя: вход с другого устройства не выкидывает с первого
    if not user.token:
        user.token = secrets.token_hex(32)
    db.commit()
    db.refresh(user)
    return LoginOut(token=user.token, user=user_out(user))


@app.get("/auth/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return user_out(user)


@app.post("/auth/logout", status_code=204)
def logout(user: User = Depends(current_user), db: Session = Depends(get_db)):
    user.token = None
    db.commit()
    return Response(status_code=204)


# ---------- Анкета ----------

@app.get("/profile", response_model=ProfileOut)
def get_profile(p: Profile = Depends(current_profile)):
    return profile_out(p)


@app.put("/profile", response_model=ProfileOut)
def save_profile(payload: ProfileIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if user.profile is None:
        user.profile = Profile(user_id=user.id)
    for field, value in payload.model_dump().items():
        setattr(user.profile, field, value)
    db.commit()
    db.refresh(user.profile)
    return profile_out(user.profile)


# ---------- Планы и чек-листы ----------

@app.get("/plan/today", response_model=ChecklistOut)
def plan_today(p: Profile = Depends(current_profile), db: Session = Depends(get_db)):
    return checklist_out(db, p, "today")


@app.post("/plan/today/{key}/toggle", response_model=ChecklistOut)
def toggle_today(key: str, p: Profile = Depends(current_profile), db: Session = Depends(get_db)):
    return toggle_check(db, p, "today", key)


@app.get("/checklists/{kind}", response_model=ChecklistOut)
def get_checklist(kind: Literal["rehab", "prep"], p: Profile = Depends(current_profile), db: Session = Depends(get_db)):
    return checklist_out(db, p, kind)


@app.post("/checklists/{kind}/{key}/toggle", response_model=ChecklistOut)
def toggle_checklist(kind: Literal["rehab", "prep"], key: str, p: Profile = Depends(current_profile), db: Session = Depends(get_db)):
    return toggle_check(db, p, kind, key)


# ---------- Библиотека ----------

@app.get("/materials/categories", response_model=list[str])
def categories():
    return content.CATEGORIES


@app.get("/materials", response_model=list[MaterialOut])
def list_materials(
    category: str = Query(default="Все"),
    q: Optional[str] = Query(default=None, max_length=100),
    p: Profile = Depends(current_profile),
    db: Session = Depends(get_db),
):
    items = personalized_materials(db, p)
    if category != "Все":
        items = [i for i in items if i.category == category]
    if q and q.strip():
        needle = q.strip().lower()
        items = [i for i in items if needle in i.title.lower() or needle in i.body.lower()]
    return items


@app.get("/materials/{material_id}", response_model=MaterialOut)
def get_material(material_id: str, p: Profile = Depends(current_profile), db: Session = Depends(get_db)):
    for m in personalized_materials(db, p):
        if m.id == material_id:
            return m
    raise HTTPException(status_code=404, detail="Материал не найден")


@app.get("/recommendations", response_model=list[MaterialOut])
def recommendations(p: Profile = Depends(current_profile), db: Session = Depends(get_db)):
    """Три самых подходящих материала: сначала те, что выбраны по ответам анкеты."""
    return personalized_materials(db, p)[:3]


# ---------- Путь и руководство для близких ----------

@app.get("/roadmap", response_model=RoadmapOut)
def roadmap(p: Profile = Depends(current_profile)):
    cur = content.STAGES.index(p.stage)
    stages = []
    for i, key in enumerate(content.STAGES):
        status = "done" if i < cur else "now" if i == cur else "next"
        stages.append({"key": key, "label": content.STAGE_LABEL[key], "status": status, **content.ROADMAP[key]})
    return RoadmapOut(current=p.stage, stages=stages)


@app.get("/caregiver", response_model=CaregiverOut)
def caregiver(p: Profile = Depends(current_profile)):
    return CaregiverOut(
        caregiver_name=p.caregiver_name,
        caregiver_phone=p.caregiver_phone,
        sections=content.caregiver_guide(p),
    )


# ---------- Дневник самочувствия ----------

@app.get("/checkins", response_model=list[CheckInOut])
def list_checkins(
    limit: int = Query(default=14, ge=1, le=100),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    q = select(CheckIn).where(CheckIn.user_id == user.id).order_by(CheckIn.created_at.desc(), CheckIn.id.desc()).limit(limit)
    return list(db.scalars(q))


@app.post("/checkins", response_model=CheckInOut, status_code=201)
def create_checkin(payload: CheckInIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    entry = CheckIn(user_id=user.id, **payload.model_dump())
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry

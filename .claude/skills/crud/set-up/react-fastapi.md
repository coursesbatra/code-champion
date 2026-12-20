# Stack 3: React + Python (FastAPI)

Frontend: see [react-frontend.md](react-frontend.md).
Backend: Python 3.12+, FastAPI, SQLAlchemy 2, Pydantic v2, PostgreSQL. Runs at `http://localhost:8000`.
Python tooling: **always uv** (https://docs.astral.sh/uv/). Never pip, venv or requirements.txt.

## 1. Create the backend
```bash
uv --version                       # install uv first if this fails (see below)
cd crud-app
uv init backend --bare --python 3.12
cd backend
uv add "fastapi[standard]" sqlalchemy "psycopg[binary]" pydantic-settings
```
`uv add` writes the dependencies into `pyproject.toml`, pins exact versions in `uv.lock` (commit it) and
creates `.venv/` for you. No activation needed: run everything with `uv run`.

Install uv: Windows `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`,
macOS/Linux `curl -LsSf https://astral.sh/uv/install.sh | sh`. uv downloads Python 3.12 itself if it's missing.

## 2. Folder structure
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py            # App, CORS, routers
│   ├── config.py          # Settings from .env
│   ├── database.py        # Engine + session
│   ├── models.py          # SQLAlchemy tables
│   ├── schemas.py         # Pydantic request/response
│   ├── services/
│   │   ├── __init__.py
│   │   └── task_service.py  # Database logic
│   └── routers/
│       ├── __init__.py
│       └── tasks.py       # HTTP endpoints
├── .env
├── pyproject.toml     # Dependencies (written by uv add)
└── uv.lock            # Exact versions (written by uv, commit it)
```

## 3. Environment variables
`backend/.env`
```
DATABASE_URL=postgresql+psycopg://crud:crud@localhost:5432/crud_db
CORS_ORIGIN=http://localhost:5173
```

## 4. Starter code

`app/config.py`
```python
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str
    cors_origin: str = "http://localhost:5173"

    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()
```

`app/database.py`
```python
from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import settings

engine = create_engine(settings.database_url)
SessionLocal = sessionmaker(bind=engine, autoflush=False)


class Base(DeclarativeBase):
    pass


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

`app/models.py`
```python
from datetime import datetime

from sqlalchemy import String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    completed: Mapped[bool] = mapped_column(default=False)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())
```

`app/schemas.py`
```python
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    completed: bool = False


class TaskRead(BaseModel):
    model_config = ConfigDict(from_attributes=True, alias_generator=to_camel, populate_by_name=True)

    id: int
    title: str
    completed: bool
    created_at: datetime
```

`app/services/task_service.py`
```python
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Task


def find_all(db: Session) -> list[Task]:
    return list(db.scalars(select(Task).order_by(Task.id)))
```

`app/routers/tasks.py`
```python
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import TaskRead
from app.services import task_service

router = APIRouter(prefix="/api/tasks", tags=["tasks"])


@router.get("", response_model=list[TaskRead], response_model_by_alias=True)
def get_all(db: Session = Depends(get_db)):
    return task_service.find_all(db)

# Learner adds: GET /{id}, POST (201), PUT /{id}, DELETE /{id} (204)
```

`app/main.py`
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.routers import tasks

Base.metadata.create_all(bind=engine)  # For learning; use Alembic migrations later

app = FastAPI(title="CRUD API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.cors_origin],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(tasks.router)
```

## 5. Run
```bash
uv run fastapi dev app/main.py --port 8000
```
- `http://localhost:8000/api/tasks` → should return `[]`
- `http://localhost:8000/docs` → interactive API docs (test every route here)

## Standards
- Routers → services → models; no database queries inside routers.
- Pydantic schemas for all input and output; never return raw models without `response_model`.
- Raise `HTTPException(status_code=404)` when a task is not found.
- Add type hints everywhere; format with `uv run ruff format` (add it with `uv add --dev ruff`).

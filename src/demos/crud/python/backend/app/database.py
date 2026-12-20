from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import settings

# One engine for the whole app: it keeps a pool of open connections.
engine = create_engine(settings.database_url)
SessionLocal = sessionmaker(bind=engine, autoflush=False)


class Base(DeclarativeBase):
    """Every table class inherits from this."""


def get_db() -> Generator[Session, None, None]:
    """One database session per request, always closed at the end (FastAPI dependency)."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

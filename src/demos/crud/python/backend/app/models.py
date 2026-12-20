from datetime import datetime

from sqlalchemy import Boolean, DateTime, String, false, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Task(Base):
    """One row in the tasks table."""

    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(primary_key=True)  # the database creates it: 1, 2, 3...
    title: Mapped[str] = mapped_column(String(200))
    completed: Mapped[bool] = mapped_column(Boolean, server_default=false())
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

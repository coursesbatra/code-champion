from typing import Annotated

from fastapi import APIRouter, Depends, Path, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import TaskInput, TaskOut
from app.services import task_service

router = APIRouter(prefix="/api/tasks", tags=["tasks"])

# Reusable types: FastAPI reads them and does the work for us.
Db = Annotated[Session, Depends(get_db)]  # a fresh session for every request
TaskId = Annotated[int, Path(gt=0)]  # must be a whole number above 0, or 422


@router.get("", response_model=list[TaskOut])
def get_all(db: Db):
    return task_service.find_all(db)


@router.get("/{task_id}", response_model=TaskOut)
def get_one(task_id: TaskId, db: Db):
    return task_service.find_by_id(db, task_id)


@router.post("", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
def create(data: TaskInput, db: Db):
    return task_service.create(db, data)


@router.put("/{task_id}", response_model=TaskOut)
def update(task_id: TaskId, data: TaskInput, db: Db):
    return task_service.update(db, task_id, data)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove(task_id: TaskId, db: Db) -> None:
    task_service.remove(db, task_id)

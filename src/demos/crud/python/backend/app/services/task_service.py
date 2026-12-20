from sqlalchemy import select
from sqlalchemy.orm import Session

from app.errors import NotFoundError
from app.models import Task
from app.schemas import TaskInput


def find_all(db: Session) -> list[Task]:
    return list(db.scalars(select(Task).order_by(Task.id)))


def find_by_id(db: Session, task_id: int) -> Task:
    task = db.get(Task, task_id)
    if task is None:
        raise NotFoundError(f"Task {task_id} not found.")
    return task


def create(db: Session, data: TaskInput) -> Task:
    task = Task(title=data.title, completed=data.completed)
    db.add(task)
    db.commit()
    db.refresh(task)  # load the id and created_at the database just created
    return task


def update(db: Session, task_id: int, data: TaskInput) -> Task:
    task = find_by_id(db, task_id)
    task.title = data.title
    task.completed = data.completed
    db.commit()
    db.refresh(task)
    return task


def remove(db: Session, task_id: int) -> None:
    task = find_by_id(db, task_id)
    db.delete(task)
    db.commit()

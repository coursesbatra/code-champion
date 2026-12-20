"""User management. Who may call these is decided by require_permission; here are the business rules."""

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.errors import HttpError
from app.models import User
from app.roles import Role


def list_users(db: Session) -> list[User]:
    """READ: every user, newest first."""
    return list(db.scalars(select(User).order_by(User.created_at.desc())))


def _get_user(db: Session, user_id: uuid.UUID) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise HttpError(404, "User not found.")
    return user


def change_role(db: Session, actor: User, user_id: uuid.UUID, role: str) -> User:
    """UPDATE ROLE: admins can't change their own role, so there is always at least one admin."""
    if role not in list(Role):
        raise HttpError(400, "Role must be user, manager or admin.")
    if actor.id == user_id:
        raise HttpError(403, "You cannot change your own role.")
    user = _get_user(db, user_id)
    user.role = role
    db.commit()
    db.refresh(user)  # load the new updated_at
    return user


def delete_user(db: Session, actor: User, user_id: uuid.UUID) -> None:
    """DELETE: admins can't delete themselves."""
    if actor.id == user_id:
        raise HttpError(403, "You cannot delete your own account here.")
    db.delete(_get_user(db, user_id))
    db.commit()

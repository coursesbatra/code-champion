"""Register, login, refresh and logout: all the auth rules in one file (no FastAPI imports)."""

import uuid
from dataclasses import dataclass

import jwt
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.errors import HttpError
from app.models import User
from app.roles import Role
from app.schemas import LoginInput, RegisterInput
from app.security import hash_password, sign_access_token, sign_refresh_token, verify_password, verify_refresh_token

SESSION_EXPIRED = "Session expired. Please sign in again."


@dataclass
class AuthSession:
    """After register, login or refresh: the user plus a fresh pair of tokens."""

    user: User
    access_token: str
    refresh_token: str


def _issue_tokens(user: User) -> AuthSession:
    return AuthSession(user, sign_access_token(user), sign_refresh_token(user))


def _find_by_email(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(User.email == email))


def register(db: Session, data: RegisterInput) -> AuthSession:
    """REGISTER: every new account starts with the "user" role."""
    if _find_by_email(db, data.email):
        raise HttpError(409, "An account with this email already exists.")
    user = User(name=data.name, email=data.email, password_hash=hash_password(data.password), role=Role.USER)
    db.add(user)
    db.commit()
    db.refresh(user)  # load the id and the dates the database just created
    return _issue_tokens(user)


def login(db: Session, data: LoginInput) -> AuthSession:
    """LOGIN: the same message for "no such email" and "wrong password", so attackers can't guess emails."""
    user = _find_by_email(db, data.email)
    if user is None or not verify_password(data.password, user.password_hash):
        raise HttpError(401, "Invalid email or password.")
    return _issue_tokens(user)


def refresh(db: Session, refresh_token: str | None) -> AuthSession:
    """REFRESH: a valid refresh cookie gives a new access token (and a new refresh token)."""
    if not refresh_token:
        raise HttpError(401, "Not signed in.")
    try:
        payload = verify_refresh_token(refresh_token)
        user = db.get(User, uuid.UUID(payload["sub"]))
    except (jwt.InvalidTokenError, KeyError, ValueError):
        raise HttpError(401, SESSION_EXPIRED)
    if user is None or user.token_version != payload.get("version"):
        raise HttpError(401, SESSION_EXPIRED)
    return _issue_tokens(user)


def logout(db: Session, refresh_token: str | None) -> None:
    """LOGOUT: raising token_version cancels every refresh token of this user (all devices)."""
    if not refresh_token:
        return
    try:
        payload = verify_refresh_token(refresh_token)
        user = db.get(User, uuid.UUID(payload["sub"]))
    except (jwt.InvalidTokenError, KeyError, ValueError):
        return  # invalid or expired token: nothing to cancel, logout still succeeds
    if user is not None:
        user.token_version += 1
        db.commit()

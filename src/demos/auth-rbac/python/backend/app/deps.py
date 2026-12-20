"""The security gates, as FastAPI dependencies: authenticate (401), authorize (403) and the rate limit (429)."""

import time
import uuid
from collections.abc import Callable
from typing import Annotated

import jwt
from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.errors import HttpError
from app.models import User
from app.roles import Permission, can
from app.security import verify_access_token

Db = Annotated[Session, Depends(get_db)]  # a fresh session for every request

# auto_error=False: we send our own 401 message instead of FastAPI's default.
bearer = HTTPBearer(auto_error=False)


def get_current_user(
    db: Db, credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]
) -> User:
    """
    Gate 1, AUTHENTICATION: "who are you?"
    Reads "Authorization: Bearer <accessToken>", checks it and loads the user from the database,
    so a deleted user or a changed role takes effect at once.
    """
    if credentials is None:
        raise HttpError(401, "Not signed in.")
    try:
        payload = verify_access_token(credentials.credentials)
        user = db.get(User, uuid.UUID(payload["sub"]))
    except (jwt.InvalidTokenError, KeyError, ValueError):
        raise HttpError(401, "Access token is invalid or expired.")
    if user is None:
        raise HttpError(401, "This account no longer exists.")
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


def require_permission(permission: Permission) -> Callable[[User], User]:
    """
    Gate 2, AUTHORIZATION: "are you allowed to do this?" Always runs after authenticate.
    Usage: actor: Annotated[User, Depends(require_permission(Permission.USERS_READ))]
      401 = we don't know who you are, 403 = we know who you are, but you're not allowed.
    """

    def check(user: CurrentUser) -> User:
        if not can(user.role, permission):
            raise HttpError(403, "You don't have permission to do this.")
        return user

    return check


# Rate limit: at most 20 register/login requests per 15 minutes per IP (in memory: fine for one server).
LIMIT = 20
WINDOW_SECONDS = 15 * 60
_windows: dict[str, tuple[float, int]] = {}


def auth_rate_limit(request: Request) -> None:
    """Slows down password guessing."""
    ip = request.client.host if request.client else "unknown"
    now = time.monotonic()
    start, count = _windows.get(ip, (now, 0))
    if now - start > WINDOW_SECONDS:
        start, count = now, 0
    _windows[ip] = (start, count + 1)
    if count + 1 > LIMIT:
        raise HttpError(429, "Too many attempts. Please try again in 15 minutes.")

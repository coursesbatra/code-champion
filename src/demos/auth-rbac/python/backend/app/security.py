"""Passwords (bcrypt), tokens (JWT) and the refresh cookie."""

from datetime import UTC, datetime, timedelta
from typing import Any

import bcrypt
import jwt
from fastapi import Response

from app.config import settings
from app.models import User

REFRESH_COOKIE = "refreshToken"
ALGORITHM = "HS256"


def hash_password(password: str) -> str:
    """A one-way hash with a random salt inside. 12 rounds: slow on purpose, so guessing is expensive."""
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt(rounds=12)).decode()


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), password_hash.encode())
    except ValueError:  # e.g. a password over bcrypt's 72-byte limit
        return False


def _sign(claims: dict[str, Any], secret: str, lifetime: timedelta) -> str:
    now = datetime.now(UTC)
    return jwt.encode({**claims, "iat": now, "exp": now + lifetime}, secret, algorithm=ALGORITHM)


def sign_access_token(user: User) -> str:
    """Access token: short-lived (15 min), sent in the Authorization header, kept in memory by React."""
    return _sign({"sub": str(user.id)}, settings.access_token_secret, timedelta(minutes=settings.access_token_minutes))


def sign_refresh_token(user: User) -> str:
    """Refresh token: long-lived (7 days), stored in an httpOnly cookie that JavaScript can't read."""
    return _sign(
        {"sub": str(user.id), "version": user.token_version},
        settings.refresh_token_secret,
        timedelta(days=settings.refresh_token_days),
    )


def verify_access_token(token: str) -> dict[str, Any]:
    """Both raise jwt.InvalidTokenError if the token is invalid or expired."""
    return jwt.decode(token, settings.access_token_secret, algorithms=[ALGORITHM])


def verify_refresh_token(token: str) -> dict[str, Any]:
    return jwt.decode(token, settings.refresh_token_secret, algorithms=[ALGORITHM])


def set_refresh_cookie(response: Response, token: str) -> None:
    """Only sent to /api/auth, never readable by JavaScript, SameSite=Strict, HTTPS-only in production."""
    response.set_cookie(
        REFRESH_COOKIE,
        token,
        max_age=settings.refresh_token_days * 24 * 60 * 60,
        path="/api/auth",
        secure=settings.is_production,
        httponly=True,
        samesite="strict",
    )


def clear_refresh_cookie(response: Response) -> None:
    response.delete_cookie(
        REFRESH_COOKIE, path="/api/auth", secure=settings.is_production, httponly=True, samesite="strict"
    )

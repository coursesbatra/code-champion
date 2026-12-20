from typing import Annotated

from fastapi import APIRouter, Cookie, Depends, Response, status

from app.deps import CurrentUser, Db, auth_rate_limit
from app.schemas import AuthOut, LoginInput, RegisterInput, UserOut
from app.security import REFRESH_COOKIE, clear_refresh_cookie, set_refresh_cookie
from app.services import auth_service
from app.services.auth_service import AuthSession

router = APIRouter(prefix="/api/auth", tags=["auth"])

# The refresh token, read from the httpOnly cookie (None if there is none).
RefreshCookie = Annotated[str | None, Cookie(alias=REFRESH_COOKIE)]


def _send_session(response: Response, session: AuthSession) -> AuthOut:
    """The refresh token goes into the httpOnly cookie; only the user and access token go into the JSON."""
    set_refresh_cookie(response, session.refresh_token)
    return AuthOut(user=UserOut.model_validate(session.user), access_token=session.access_token)


@router.post("/register", response_model=AuthOut, status_code=status.HTTP_201_CREATED, dependencies=[Depends(auth_rate_limit)])
def register(data: RegisterInput, response: Response, db: Db):
    return _send_session(response, auth_service.register(db, data))


@router.post("/login", response_model=AuthOut, dependencies=[Depends(auth_rate_limit)])
def login(data: LoginInput, response: Response, db: Db):
    return _send_session(response, auth_service.login(db, data))


@router.post("/refresh", response_model=AuthOut)
def refresh(response: Response, db: Db, refresh_token: RefreshCookie = None):
    return _send_session(response, auth_service.refresh(db, refresh_token))


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(response: Response, db: Db, refresh_token: RefreshCookie = None) -> None:
    auth_service.logout(db, refresh_token)
    clear_refresh_cookie(response)


@router.get("/me", response_model=UserOut)
def me(user: CurrentUser):
    """The signed-in user (set by get_current_user)."""
    return user

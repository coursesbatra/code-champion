import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError
from starlette.exceptions import HTTPException

logger = logging.getLogger(__name__)


class HttpError(Exception):
    """An error with a status code, e.g. HttpError(401, "Not signed in."). Raised by services and dependencies."""

    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status
        self.message = message


def _first_message(exc: RequestValidationError) -> str:
    """Our own messages ("Password must be at least 8 characters.") or Pydantic's, with the field name."""
    error = exc.errors()[0]
    if error["type"] == "json_invalid":
        return "The request body is not valid JSON."
    if error["type"] == "value_error":
        return str(error["ctx"]["error"])
    return f"{error['loc'][-1]}: {error['msg']}"


def register_error_handlers(app: FastAPI) -> None:
    """Every error leaves the API in the same shape: { "message": "..." }."""

    @app.exception_handler(HttpError)
    async def http_error(request: Request, exc: HttpError) -> JSONResponse:
        return JSONResponse(status_code=exc.status, content={"message": exc.message})

    @app.exception_handler(RequestValidationError)
    async def invalid_input(request: Request, exc: RequestValidationError) -> JSONResponse:
        return JSONResponse(status_code=422, content={"message": _first_message(exc)})

    @app.exception_handler(IntegrityError)
    async def duplicate(request: Request, exc: IntegrityError) -> JSONResponse:
        # The unique email index, hit by two registrations at the same time
        return JSONResponse(status_code=409, content={"message": "An account with this email already exists."})

    @app.exception_handler(HTTPException)
    async def starlette_error(request: Request, exc: HTTPException) -> JSONResponse:
        # e.g. 404 for an unknown URL, 405 for a wrong method
        return JSONResponse(status_code=exc.status_code, content={"message": str(exc.detail)})

    @app.exception_handler(Exception)
    async def unexpected(request: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unexpected error")  # the real error stays in the server log
        return JSONResponse(status_code=500, content={"message": "Something went wrong on the server."})

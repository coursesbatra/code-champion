import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

logger = logging.getLogger(__name__)


class NotFoundError(Exception):
    """Raised by the service when a task doesn't exist. Turned into 404 below."""

    def __init__(self, message: str):
        super().__init__(message)
        self.message = message


def _first_message(exc: RequestValidationError) -> str:
    """Our own messages ("Title is required.") or Pydantic's, with the field name."""
    error = exc.errors()[0]
    if error["type"] == "json_invalid":
        return "The request body is not valid JSON."
    if error["type"] == "value_error":
        return str(error["ctx"]["error"])
    return f"{error['loc'][-1]}: {error['msg']}"


def register_error_handlers(app: FastAPI) -> None:
    """Every error leaves the API in the same shape: { "message": "..." }."""

    @app.exception_handler(NotFoundError)
    async def not_found(request: Request, exc: NotFoundError) -> JSONResponse:
        return JSONResponse(status_code=404, content={"message": exc.message})

    @app.exception_handler(RequestValidationError)
    async def invalid_input(request: Request, exc: RequestValidationError) -> JSONResponse:
        return JSONResponse(status_code=422, content={"message": _first_message(exc)})

    @app.exception_handler(HTTPException)
    async def http_error(request: Request, exc: HTTPException) -> JSONResponse:
        # e.g. 404 for an unknown URL, 405 for a wrong method
        return JSONResponse(status_code=exc.status_code, content={"message": str(exc.detail)})

    @app.exception_handler(Exception)
    async def unexpected(request: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unexpected error")  # the real error stays in the server log
        return JSONResponse(status_code=500, content={"message": "Something went wrong on the server."})

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.errors import register_error_handlers
from app.routers import auth, users


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Runs once at start-up: create the users table if it doesn't exist yet.
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Auth & RBAC API", lifespan=lifespan)

# allow_credentials lets the browser send the refresh cookie from the React app.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.cors_origin],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

register_error_handlers(app)
app.include_router(auth.router)
app.include_router(users.router)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}

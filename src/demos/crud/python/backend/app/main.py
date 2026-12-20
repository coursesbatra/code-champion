from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.errors import register_error_handlers
from app.routers import tasks


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Runs once at start-up: create the tasks table if it doesn't exist yet.
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Task Manager API", lifespan=lifespan)

# Let the React app (another port = another origin) call the API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.cors_origin],
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type"],
)

register_error_handlers(app)
app.include_router(tasks.router)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}

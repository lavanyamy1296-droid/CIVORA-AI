from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .database import Base, SessionLocal, engine
from .routers import analyze, auth, deadlines, notifications, objections
from .seed import seed_database
from .services.ai_service import _has_live_gemini_key

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.app_name,
    description=(
        "AI-powered government notification accessibility API helping citizens "
        "FIND, UNDERSTAND, and ACT on public notices in English, Kannada, and Hindi."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(notifications.router)
app.include_router(analyze.router)
app.include_router(deadlines.router)
app.include_router(objections.router)


@app.get("/api/health", tags=["Health"])
def health_check():
    """Verify backend health and AI provider status without exposing secrets."""
    return {
        "status": "ok",
        "service": "civora-ai-backend",
        "gemini_configured": _has_live_gemini_key(),
        "database_dialect": engine.dialect.name,
    }

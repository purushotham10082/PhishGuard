"""
PhishGuard FastAPI Application — SQLite edition (no Docker/PostgreSQL needed)
"""
from __future__ import annotations

import logging
import time
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1 import api_router
from app.core.config import settings
from app.db.session import create_tables
from app.schemas.analysis import HealthResponse
from app.services.predictor import predictor

logging.basicConfig(
    level   = logging.DEBUG if settings.DEBUG else logging.INFO,
    format  = "%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    datefmt = "%H:%M:%S",
)
logger = logging.getLogger("phishguard")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    logger.info("🚀 PhishGuard starting...")
    logger.info("📦 Database: %s", settings.DATABASE_URL)
    create_tables()
    logger.info("✅ Database tables ready (SQLite)")
    logger.info(
        "🤖 Model: %s",
        "ML model loaded" if predictor.model_loaded else "rule-based fallback active",
    )
    yield
    logger.info("🛑 PhishGuard shutting down")


app = FastAPI(
    title       = settings.APP_NAME,
    version     = settings.APP_VERSION,
    description = "AI-Powered Phishing Email Detection API",
    docs_url    = "/docs",
    redoc_url   = "/redoc",
    lifespan    = lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins     = settings.cors_origins,
    allow_credentials = True,
    allow_methods     = ["*"],
    allow_headers     = ["*"],
)


@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    ms = int((time.perf_counter() - start) * 1000)
    response.headers["X-Process-Time-Ms"] = str(ms)
    return response


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error("Unhandled exception: %s", exc, exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal server error. Please try again."},
    )


app.include_router(api_router, prefix="/api/v1")


@app.get("/", include_in_schema=False)
def root():
    return {
        "name":     settings.APP_NAME,
        "version":  settings.APP_VERSION,
        "database": "SQLite (phishguard.db)",
        "docs":     "/docs",
        "status":   "running",
    }


@app.get("/health", response_model=HealthResponse, tags=["Health"])
def health() -> HealthResponse:
    db_ok = False
    try:
        from app.db.session import SessionLocal
        import sqlalchemy
        db = SessionLocal()
        db.execute(sqlalchemy.text("SELECT 1"))
        db.close()
        db_ok = True
    except Exception:
        pass

    return HealthResponse(
        status             = "healthy" if db_ok else "degraded",
        version            = settings.APP_VERSION,
        model_loaded       = predictor.model_loaded,
        database_connected = db_ok,
    )

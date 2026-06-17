from functools import lru_cache
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ── App ──────────────────────────────────────────────────
    APP_NAME: str = "PhishGuard"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    # ── Security ─────────────────────────────────────────────
    SECRET_KEY: str = "dev-secret-key-change-in-production"
    JWT_SECRET_KEY: str = "dev-jwt-secret-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # ── Database (SQLite default - zero config!) ─────────────
    DATABASE_URL: str = "sqlite:///./phishguard.db"

    # ── CORS ─────────────────────────────────────────────────
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    @property
    def cors_origins(self) -> List[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]

    # ── ML Paths ─────────────────────────────────────────────
    MODEL_PATH: str = "../ml/models/phishing_model.joblib"
    VECTORIZER_PATH: str = "../ml/models/tfidf_vectorizer.joblib"
    LABEL_ENCODER_PATH: str = "../ml/models/label_encoder.joblib"


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()

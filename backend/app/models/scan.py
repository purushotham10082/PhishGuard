from datetime import datetime, timezone
from enum import Enum
from sqlalchemy import (
    Column,
    String,
    Float,
    Integer,
    DateTime,
    Text,
    JSON,
)

# Use String for UUID — SQLite doesn't have native UUID type
import uuid

from app.db.session import Base


class VerdictEnum(str, Enum):
    phishing = "phishing"
    legitimate = "legitimate"


class RiskLevelEnum(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class ScanRecord(Base):
    __tablename__ = "scan_records"

    id = Column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4()), index=True
    )

    # ── Verdict ──────────────────────────────────────────────
    verdict = Column(String(20), nullable=False, index=True)  # phishing | legitimate
    confidence = Column(Float, nullable=False)  # 0.0 – 1.0
    risk_score = Column(Float, nullable=False)  # 0.0 – 100.0
    risk_level = Column(
        String(20), nullable=False, index=True
    )  # low|medium|high|critical

    # ── Email metadata ────────────────────────────────────────
    email_preview = Column(Text, nullable=False)
    subject = Column(String(500), nullable=True)
    source = Column(String(20), nullable=False, default="paste")
    filename = Column(String(255), nullable=True)
    email_length = Column(Integer, nullable=False, default=0)

    # ── Extracted features (JSON) ─────────────────────────────
    features = Column(JSON, nullable=True)
    indicators = Column(JSON, nullable=True)

    # ── Explanation ───────────────────────────────────────────
    explanation = Column(Text, nullable=True)

    # ── Performance ───────────────────────────────────────────
    processing_time_ms = Column(Integer, nullable=False, default=0)

    # ── Timestamps ────────────────────────────────────────────
    scanned_at = Column(
        DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        index=True,
    )
    created_at = Column(
        DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    def __repr__(self) -> str:
        return (
            f"<ScanRecord id={self.id} verdict={self.verdict} risk={self.risk_score}>"
        )

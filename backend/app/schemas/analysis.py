from __future__ import annotations
from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import UUID
from pydantic import BaseModel, Field, field_validator


# ── Shared enums ──────────────────────────────────────────
class Verdict(str):
    phishing   = "phishing"
    legitimate = "legitimate"


class RiskLevel(str):
    low      = "low"
    medium   = "medium"
    high     = "high"
    critical = "critical"


# ── Request ───────────────────────────────────────────────
class AnalyzeRequest(BaseModel):
    content: str = Field(..., min_length=10, max_length=500_000,
                         description="Raw email content to analyse")
    source: str  = Field(default="paste",
                         description="Input method: paste | txt | eml")
    filename: Optional[str] = Field(default=None, max_length=255)

    @field_validator("source")
    @classmethod
    def validate_source(cls, v: str) -> str:
        if v not in {"paste", "txt", "eml"}:
            raise ValueError("source must be paste, txt, or eml")
        return v


# ── Sub-objects ───────────────────────────────────────────
class ExtractedFeatures(BaseModel):
    url_count: int
    suspicious_url_count: int
    urls: List[str]
    suspicious_keywords: List[str]
    keyword_count: int
    email_length: int
    capital_ratio: float
    special_char_count: int
    has_html: bool
    has_attachments: bool
    sender_domain: Optional[str]
    subject: Optional[str]


class PhishingIndicator(BaseModel):
    feature: str
    value: Any
    severity: str   # low | medium | high
    description: str


# ── Scan response ─────────────────────────────────────────
class ScanResponse(BaseModel):
    id: str
    verdict: str
    confidence: float
    risk_score: float
    risk_level: str
    features: ExtractedFeatures
    indicators: List[PhishingIndicator]
    explanation: str
    processing_time_ms: int
    scanned_at: str
    email_preview: str


# ── History item ──────────────────────────────────────────
class HistoryItem(BaseModel):
    id: str
    verdict: str
    confidence: float
    risk_score: float
    risk_level: str
    email_preview: str
    subject: Optional[str]
    scanned_at: str
    processing_time_ms: int

    class Config:
        from_attributes = True


class HistoryListResponse(BaseModel):
    items: List[HistoryItem]
    total: int
    page: int
    page_size: int


# ── Dashboard stats ───────────────────────────────────────
class DashboardStats(BaseModel):
    total_scans: int
    phishing_count: int
    legitimate_count: int
    avg_risk_score: float
    scans_today: int
    scans_this_week: int
    phishing_rate: float


class TimeSeriesPoint(BaseModel):
    date: str
    phishing: int
    legitimate: int
    total: int


class DashboardChartData(BaseModel):
    time_series: List[TimeSeriesPoint]
    verdict_distribution: Dict[str, int]
    risk_distribution: Dict[str, int]


# ── Model metrics ─────────────────────────────────────────
class ConfusionMatrix(BaseModel):
    true_negative: int
    false_positive: int
    false_negative: int
    true_positive: int


class FeatureImportance(BaseModel):
    feature: str
    importance: float


class ModelMetrics(BaseModel):
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    roc_auc: float
    confusion_matrix: ConfusionMatrix
    feature_importance: List[FeatureImportance]
    training_samples: int
    test_samples: int
    model_version: str
    trained_at: str


# ── Health check ──────────────────────────────────────────
class HealthResponse(BaseModel):
    status: str
    version: str
    model_loaded: bool
    database_connected: bool

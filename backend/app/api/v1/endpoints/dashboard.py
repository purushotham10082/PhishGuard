"""
/api/v1/dashboard — stats and chart data
/api/v1/model     — ML model performance metrics
"""
from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.analysis import (
    ConfusionMatrix,
    DashboardChartData,
    DashboardStats,
    FeatureImportance,
    ModelMetrics,
    TimeSeriesPoint,
)
from app.services.predictor import predictor
from app.services.scan_service import (
    get_dashboard_stats,
    get_history,
    get_time_series,
)

dashboard_router = APIRouter(prefix="/dashboard", tags=["Dashboard"])
model_router     = APIRouter(prefix="/model",     tags=["Model"])


# ── Dashboard stats ───────────────────────────────────────
@dashboard_router.get("/stats", response_model=DashboardStats)
def stats(db: Session = Depends(get_db)) -> DashboardStats:
    data = get_dashboard_stats(db)
    return DashboardStats(**data)


@dashboard_router.get("/charts", response_model=DashboardChartData)
def charts(days: int = 30, db: Session = Depends(get_db)) -> DashboardChartData:
    series = get_time_series(db, days=days)

    # Verdict distribution
    stats_data = get_dashboard_stats(db)
    verdict_dist = {
        "phishing":   stats_data["phishing_count"],
        "legitimate": stats_data["legitimate_count"],
    }

    # Risk distribution from history
    items, _ = get_history(db, page=1, page_size=1000)
    risk_dist: dict[str, int] = {"low": 0, "medium": 0, "high": 0, "critical": 0}
    for item in items:
        level = item.risk_level.value if hasattr(item.risk_level, "value") else item.risk_level
        risk_dist[level] = risk_dist.get(level, 0) + 1

    return DashboardChartData(
        time_series            = [TimeSeriesPoint(**p) for p in series],
        verdict_distribution   = verdict_dist,
        risk_distribution      = risk_dist,
    )


# ── Model metrics ─────────────────────────────────────────
@model_router.get("/metrics", response_model=ModelMetrics)
def model_metrics() -> ModelMetrics:
    """
    Returns real evaluation metrics when a trained model is present,
    otherwise returns informative placeholder values.
    """
    info = predictor.get_model_info()

    # Try to load stored metrics file produced during training
    try:
        import json, os
        metrics_path = "../ml/models/metrics.json"
        if os.path.exists(metrics_path):
            with open(metrics_path) as f:
                m = json.load(f)
            return ModelMetrics(
                accuracy      = m["accuracy"],
                precision     = m["precision"],
                recall        = m["recall"],
                f1_score      = m["f1_score"],
                roc_auc       = m["roc_auc"],
                confusion_matrix = ConfusionMatrix(**m["confusion_matrix"]),
                feature_importance = [FeatureImportance(**fi) for fi in m.get("feature_importance", [])],
                training_samples = m.get("training_samples", 0),
                test_samples     = m.get("test_samples", 0),
                model_version    = info["model_version"],
                trained_at       = info["trained_at"],
            )
    except Exception:
        pass

    # Fallback — rule-based placeholder
    return ModelMetrics(
        accuracy      = 0.0,
        precision     = 0.0,
        recall        = 0.0,
        f1_score      = 0.0,
        roc_auc       = 0.0,
        confusion_matrix = ConfusionMatrix(
            true_negative=0, false_positive=0,
            false_negative=0, true_positive=0,
        ),
        feature_importance = [],
        training_samples   = 0,
        test_samples       = 0,
        model_version      = info["model_version"],
        trained_at         = info["trained_at"],
    )

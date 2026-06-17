"""
ML Predictor service.
Loads the trained model from disk and exposes a predict() method.
Falls back to a rule-based heuristic when the model file is absent
(useful during Phase 1 & 2 before the ML pipeline is trained).
"""
from __future__ import annotations

import logging
import math
import os
import time
from datetime import datetime, timezone
from typing import List, Optional
import uuid

from app.core.config import settings
from app.schemas.analysis import (
    ExtractedFeatures,
    PhishingIndicator,
    ScanResponse,
)
from app.services.feature_extractor import extract_features

logger = logging.getLogger(__name__)


def _risk_level(score: float) -> str:
    if score >= 80:
        return "critical"
    if score >= 60:
        return "high"
    if score >= 35:
        return "medium"
    return "low"


def _build_indicators(features: ExtractedFeatures, verdict: str) -> List[PhishingIndicator]:
    indicators: List[PhishingIndicator] = []

    if features.suspicious_url_count > 0:
        indicators.append(PhishingIndicator(
            feature     = "Suspicious URLs",
            value       = features.suspicious_url_count,
            severity    = "high" if features.suspicious_url_count > 2 else "medium",
            description = f"Found {features.suspicious_url_count} URL(s) matching known phishing patterns (IP addresses, URL shorteners, deceptive domains).",
        ))

    if features.keyword_count > 0:
        sev = "high" if features.keyword_count > 4 else "medium" if features.keyword_count > 1 else "low"
        indicators.append(PhishingIndicator(
            feature     = "Suspicious Keywords",
            value       = features.keyword_count,
            severity    = sev,
            description = f"Detected {features.keyword_count} phishing keyword(s): {', '.join(features.suspicious_keywords[:5])}.",
        ))

    if features.capital_ratio > 0.35:
        indicators.append(PhishingIndicator(
            feature     = "Excessive Capitalisation",
            value       = f"{features.capital_ratio * 100:.1f}%",
            severity    = "medium",
            description = "Unusually high proportion of capital letters — a common urgency tactic.",
        ))

    if features.url_count > 8:
        indicators.append(PhishingIndicator(
            feature     = "High URL Density",
            value       = features.url_count,
            severity    = "medium",
            description = f"Email contains {features.url_count} links, which is above the typical threshold.",
        ))

    if features.has_html and features.suspicious_url_count > 0:
        indicators.append(PhishingIndicator(
            feature     = "HTML with Suspicious Links",
            value       = "Yes",
            severity    = "high",
            description = "HTML-formatted email containing suspicious hyperlinks — a hallmark of phishing.",
        ))

    if features.has_attachments:
        indicators.append(PhishingIndicator(
            feature     = "Email Attachment",
            value       = "Yes",
            severity    = "medium",
            description = "Email contains an attachment which may carry malware.",
        ))

    return indicators


def _build_explanation(
    verdict: str,
    risk_score: float,
    features: ExtractedFeatures,
    indicators: List[PhishingIndicator],
) -> str:
    if verdict == "phishing":
        parts = [
            f"This email has been classified as PHISHING with a risk score of {risk_score:.0f}/100. "
        ]
        if indicators:
            high = [i for i in indicators if i.severity == "high"]
            if high:
                parts.append(
                    f"Primary reasons: {'; '.join(i.feature for i in high)}. "
                )
        parts.append(
            "Do not click any links or open attachments. "
            "Report this email to your security team."
        )
        return "".join(parts)
    else:
        return (
            f"This email appears LEGITIMATE with a risk score of {risk_score:.0f}/100. "
            "No significant phishing indicators were detected. "
            "Always remain cautious — no automated system is 100% accurate."
        )


class Predictor:
    """
    Wraps the trained sklearn pipeline.
    If the model file is missing, uses a transparent rule-based fallback.
    """

    def __init__(self) -> None:
        self._model = None
        self._vectorizer = None
        self._model_version = "rule-based-fallback"
        self._trained_at = datetime.now(timezone.utc).isoformat()
        self._load_model()

    def _load_model(self) -> None:
        try:
            import joblib
            if os.path.exists(settings.MODEL_PATH):
                self._model      = joblib.load(settings.MODEL_PATH)
                self._vectorizer = joblib.load(settings.VECTORIZER_PATH)
                self._model_version = "rf-v1"
                logger.info("✅ ML model loaded from %s", settings.MODEL_PATH)
            else:
                logger.warning(
                    "⚠️  Model file not found at %s — using rule-based fallback.",
                    settings.MODEL_PATH,
                )
        except Exception as exc:
            logger.error("Failed to load ML model: %s — using fallback.", exc)

    @property
    def model_loaded(self) -> bool:
        return self._model is not None

    # ── Rule-based fallback ───────────────────────────────
    def _rule_based_score(self, features: ExtractedFeatures) -> float:
        score = 0.0
        score += min(features.suspicious_url_count * 15, 40)
        score += min(features.keyword_count * 8, 35)
        score += min(features.capital_ratio * 30, 15)
        if features.has_html and features.suspicious_url_count > 0:
            score += 10
        if features.has_attachments:
            score += 8
        if features.url_count > 10:
            score += 5
        return min(score, 100.0)

    def predict(self, content: str, source: str = "paste", filename: Optional[str] = None) -> ScanResponse:
        t0 = time.perf_counter()

        features = extract_features(content)

        if self._model is not None and self._vectorizer is not None:
            # Use trained ML model
            X       = self._vectorizer.transform([content])
            proba   = self._model.predict_proba(X)[0]
            # assume label order: 0=legitimate, 1=phishing
            phish_prob = float(proba[1]) if len(proba) > 1 else float(proba[0])
            risk_score = round(phish_prob * 100, 2)
            verdict    = "phishing" if phish_prob >= 0.5 else "legitimate"
            confidence = phish_prob if verdict == "phishing" else 1 - phish_prob
        else:
            # Rule-based fallback
            risk_score = round(self._rule_based_score(features), 2)
            verdict    = "phishing" if risk_score >= 40 else "legitimate"
            confidence = min(risk_score / 100 * 1.2, 0.99) if verdict == "phishing" else max(1 - risk_score / 100, 0.60)

        risk_level  = _risk_level(risk_score)
        indicators  = _build_indicators(features, verdict)
        explanation = _build_explanation(verdict, risk_score, features, indicators)
        elapsed_ms  = int((time.perf_counter() - t0) * 1000)

        return ScanResponse(
            id                 = str(uuid.uuid4()),
            verdict            = verdict,
            confidence         = round(confidence, 4),
            risk_score         = risk_score,
            risk_level         = risk_level,
            features           = features,
            indicators         = indicators,
            explanation        = explanation,
            processing_time_ms = elapsed_ms,
            scanned_at         = datetime.now(timezone.utc).isoformat(),
            email_preview      = content[:300].strip(),
        )

    def get_model_info(self) -> dict:
        return {
            "model_version": self._model_version,
            "model_loaded":  self.model_loaded,
            "trained_at":    self._trained_at,
        }


# Singleton
predictor = Predictor()

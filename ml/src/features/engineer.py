"""
Feature engineering for the ML training pipeline.
Converts raw email text into a numeric feature matrix.
"""
from __future__ import annotations

import re
import string
from typing import List

import numpy as np
import pandas as pd
from bs4 import BeautifulSoup

# ── Constants ─────────────────────────────────────────────
PHISHING_KEYWORDS: List[str] = [
    "verify your account", "confirm your password", "update your billing",
    "click here", "urgent action", "account suspended", "limited time",
    "act now", "winner", "free prize", "congratulations",
    "wire transfer", "western union", "bank account", "social security",
    "credit card", "login immediately", "verify now", "unusual activity",
    "unauthorized access", "security alert", "your account will be",
    "password expired", "reset your password", "click the link below",
    "dear customer", "dear user", "kindly", "reactivate", "validate",
    "100% free", "no cost", "risk free", "guaranteed",
]

SUSPICIOUS_URL_PATTERNS: List[str] = [
    r"bit\.ly", r"goo\.gl", r"tinyurl", r"ow\.ly",
    r"\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}",
    r"@", r"\.tk$", r"\.ml$", r"\.ga$",
]

URL_RE = re.compile(r"(https?://[^\s<>\"']+|www\.[^\s<>\"']+)", re.I)


def _strip_html(text: str) -> str:
    try:
        return BeautifulSoup(text, "lxml").get_text(" ")
    except Exception:
        return re.sub(r"<[^>]+>", " ", text)


def _count_suspicious_urls(text: str) -> int:
    urls = URL_RE.findall(text)
    return sum(
        1 for u in urls
        if any(re.search(p, u, re.I) for p in SUSPICIOUS_URL_PATTERNS)
    )


def extract_numeric_features(texts: pd.Series) -> pd.DataFrame:
    """
    Returns a DataFrame with hand-crafted numeric features.
    Concatenated with TF-IDF during training.
    """
    records = []
    for raw in texts:
        plain = _strip_html(str(raw))
        lower = plain.lower()
        urls  = URL_RE.findall(raw)

        letters       = [c for c in plain if c.isalpha()]
        capital_ratio = sum(1 for c in letters if c.isupper()) / max(len(letters), 1)

        records.append({
            "email_length":         len(plain),
            "url_count":            len(urls),
            "suspicious_url_count": _count_suspicious_urls(raw),
            "keyword_count":        sum(1 for kw in PHISHING_KEYWORDS if kw in lower),
            "capital_ratio":        capital_ratio,
            "special_char_count":   sum(1 for c in plain if c in string.punctuation),
            "has_html":             int(bool(re.search(r"<html|<body|<div", raw, re.I))),
            "has_attachment":       int(bool(re.search(r"Content-Disposition:\s*attachment", raw, re.I))),
            "word_count":           len(plain.split()),
            "avg_word_length":      (
                np.mean([len(w) for w in plain.split()]) if plain.split() else 0.0
            ),
            "exclamation_count":    plain.count("!"),
            "question_count":       plain.count("?"),
            "dollar_count":         plain.count("$"),
        })

    return pd.DataFrame(records)

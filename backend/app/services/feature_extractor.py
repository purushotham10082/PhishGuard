"""
Feature extraction for email content.
Extracts URL counts, suspicious keywords, text statistics, etc.
"""
from __future__ import annotations

import re
import string
from typing import List, Optional
from bs4 import BeautifulSoup

from app.schemas.analysis import ExtractedFeatures

# ── Suspicious keyword list ───────────────────────────────
PHISHING_KEYWORDS: List[str] = [
    "verify your account", "confirm your password", "update your billing",
    "click here", "urgent action", "account suspended", "limited time",
    "act now", "winner", "free prize", "congratulations", "you have been selected",
    "wire transfer", "western union", "bank account", "social security",
    "credit card", "login immediately", "verify now", "unusual activity",
    "unauthorized access", "security alert", "your account will be",
    "password expired", "reset your password", "click the link below",
    "your paypal", "your apple id", "your amazon", "dear customer",
    "dear user", "kindly", "reactivate", "validate", "suspended",
    "100% free", "no cost", "risk free", "guaranteed",
]

# ── Suspicious URL patterns ───────────────────────────────
SUSPICIOUS_URL_PATTERNS: List[str] = [
    r"bit\.ly", r"goo\.gl", r"tinyurl", r"ow\.ly", r"t\.co",
    r"is\.gd", r"buff\.ly", r"adf\.ly",
    r"\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}",  # raw IP
    r"@",                                       # URL with @
    r"\.tk$", r"\.ml$", r"\.ga$", r"\.cf$",   # free TLDs
    r"secure.*login", r"login.*secure",
    r"account.*verify", r"verify.*account",
    r"paypal.*security", r"amazon.*login",
]

URL_REGEX = re.compile(
    r"(https?://[^\s<>\"']+|www\.[^\s<>\"']+)",
    re.IGNORECASE,
)


def _extract_urls(text: str) -> List[str]:
    return URL_REGEX.findall(text)


def _is_suspicious_url(url: str) -> bool:
    return any(re.search(pat, url, re.IGNORECASE) for pat in SUSPICIOUS_URL_PATTERNS)


def _strip_html(text: str) -> str:
    try:
        return BeautifulSoup(text, "lxml").get_text(separator=" ")
    except Exception:
        return re.sub(r"<[^>]+>", " ", text)


def _extract_subject(text: str) -> Optional[str]:
    """Pull Subject line from raw email headers."""
    match = re.search(r"^Subject:\s*(.+)$", text, re.MULTILINE | re.IGNORECASE)
    return match.group(1).strip() if match else None


def _extract_sender_domain(text: str) -> Optional[str]:
    """Pull domain from From: header."""
    match = re.search(
        r"^From:.*?@([\w.-]+)", text, re.MULTILINE | re.IGNORECASE
    )
    return match.group(1).lower() if match else None


def extract_features(raw_content: str) -> ExtractedFeatures:
    """Main feature extraction entry point."""
    has_html = bool(re.search(r"<html|<body|<div|<table", raw_content, re.IGNORECASE))
    plain    = _strip_html(raw_content) if has_html else raw_content
    lower    = plain.lower()

    # URLs
    urls             = _extract_urls(raw_content)
    suspicious_urls  = [u for u in urls if _is_suspicious_url(u)]

    # Keyword scan
    found_keywords = [kw for kw in PHISHING_KEYWORDS if kw in lower]

    # Text statistics
    email_length      = len(plain)
    letters           = [c for c in plain if c.isalpha()]
    capital_ratio     = sum(1 for c in letters if c.isupper()) / max(len(letters), 1)
    special_char_count = sum(1 for c in plain if c in string.punctuation)

    # Attachments (EML-style)
    has_attachments = bool(
        re.search(r"Content-Disposition:\s*attachment", raw_content, re.IGNORECASE)
    )

    return ExtractedFeatures(
        url_count            = len(urls),
        suspicious_url_count = len(suspicious_urls),
        urls                 = urls[:20],            # cap list size
        suspicious_keywords  = found_keywords,
        keyword_count        = len(found_keywords),
        email_length         = email_length,
        capital_ratio        = round(capital_ratio, 4),
        special_char_count   = special_char_count,
        has_html             = has_html,
        has_attachments      = has_attachments,
        sender_domain        = _extract_sender_domain(raw_content),
        subject              = _extract_subject(raw_content),
    )

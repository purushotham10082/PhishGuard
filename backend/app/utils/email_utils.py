"""Utility helpers for email content handling."""
from __future__ import annotations
import re
from typing import Optional


def sanitize_email_content(content: str, max_length: int = 500_000) -> str:
    """Strip null bytes and enforce max length."""
    content = content.replace('\x00', '')
    return content[:max_length]


def parse_eml_subject(raw: str) -> Optional[str]:
    match = re.search(r'^Subject:\s*(.+)$', raw, re.MULTILINE | re.IGNORECASE)
    return match.group(1).strip() if match else None


def parse_eml_from(raw: str) -> Optional[str]:
    match = re.search(r'^From:\s*(.+)$', raw, re.MULTILINE | re.IGNORECASE)
    return match.group(1).strip() if match else None


def truncate_preview(content: str, max_chars: int = 300) -> str:
    cleaned = re.sub(r'\s+', ' ', content).strip()
    return cleaned[:max_chars] + '…' if len(cleaned) > max_chars else cleaned


def count_words(text: str) -> int:
    return len(text.split())

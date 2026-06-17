"""Database CRUD operations for scan records."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import List, Optional, Tuple

from sqlalchemy import func, desc
from sqlalchemy.orm import Session

from app.models.scan import ScanRecord
from app.schemas.analysis import ScanResponse, HistoryItem


def save_scan(db: Session, result: ScanResponse, source: str, filename: Optional[str]) -> ScanRecord:
    record = ScanRecord(
        id                 = result.id,
        verdict            = result.verdict,
        confidence         = result.confidence,
        risk_score         = result.risk_score,
        risk_level         = result.risk_level,
        email_preview      = result.email_preview,
        subject            = result.features.subject,
        source             = source,
        filename           = filename,
        email_length       = result.features.email_length,
        features           = result.features.model_dump(),
        indicators         = [i.model_dump() for i in result.indicators],
        explanation        = result.explanation,
        processing_time_ms = result.processing_time_ms,
        scanned_at         = datetime.now(timezone.utc),
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


def get_history(
    db: Session,
    page: int = 1,
    page_size: int = 20,
    search: Optional[str] = None,
    verdict_filter: Optional[str] = None,
) -> Tuple[List[ScanRecord], int]:
    query = db.query(ScanRecord)

    if search:
        query = query.filter(
            ScanRecord.email_preview.ilike(f"%{search}%")
        )
    if verdict_filter and verdict_filter in {"phishing", "legitimate"}:
        query = query.filter(ScanRecord.verdict == verdict_filter)

    total = query.count()
    items = (
        query.order_by(desc(ScanRecord.scanned_at))
             .offset((page - 1) * page_size)
             .limit(page_size)
             .all()
    )
    return items, total


def get_scan_by_id(db: Session, scan_id: str) -> Optional[ScanRecord]:
    return db.query(ScanRecord).filter(ScanRecord.id == scan_id).first()


def delete_scan(db: Session, scan_id: str) -> bool:
    record = get_scan_by_id(db, scan_id)
    if not record:
        return False
    db.delete(record)
    db.commit()
    return True


def get_dashboard_stats(db: Session) -> dict:
    now   = datetime.now(timezone.utc)
    today = now.replace(hour=0, minute=0, second=0, microsecond=0)
    week  = now - timedelta(days=7)

    total      = db.query(func.count(ScanRecord.id)).scalar() or 0
    phishing   = db.query(func.count(ScanRecord.id)).filter(ScanRecord.verdict == "phishing").scalar() or 0
    legitimate = db.query(func.count(ScanRecord.id)).filter(ScanRecord.verdict == "legitimate").scalar() or 0
    avg_risk   = db.query(func.avg(ScanRecord.risk_score)).scalar() or 0.0

    # SQLite stores datetime as string — compare carefully
    all_records = db.query(ScanRecord).all()
    scans_today = sum(1 for r in all_records if r.scanned_at and r.scanned_at.replace(tzinfo=timezone.utc) >= today)
    scans_week  = sum(1 for r in all_records if r.scanned_at and r.scanned_at.replace(tzinfo=timezone.utc) >= week)

    return {
        "total_scans":      total,
        "phishing_count":   phishing,
        "legitimate_count": legitimate,
        "avg_risk_score":   round(float(avg_risk), 2),
        "scans_today":      scans_today,
        "scans_this_week":  scans_week,
        "phishing_rate":    round(phishing / total, 4) if total > 0 else 0.0,
    }


def get_time_series(db: Session, days: int = 30) -> List[dict]:
    since = datetime.now(timezone.utc) - timedelta(days=days)
    all_records = db.query(ScanRecord).all()

    buckets: dict[str, dict] = {}
    for r in all_records:
        if not r.scanned_at:
            continue
        scanned = r.scanned_at
        if hasattr(scanned, 'replace'):
            scanned = scanned.replace(tzinfo=timezone.utc)
        if scanned < since:
            continue
        date_key = scanned.strftime("%Y-%m-%d")
        if date_key not in buckets:
            buckets[date_key] = {"date": date_key, "phishing": 0, "legitimate": 0, "total": 0}
        buckets[date_key][r.verdict] = buckets[date_key].get(r.verdict, 0) + 1
        buckets[date_key]["total"] += 1

    return sorted(buckets.values(), key=lambda x: x["date"])

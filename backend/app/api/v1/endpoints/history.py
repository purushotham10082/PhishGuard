"""
/api/v1/history — scan history endpoints
"""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status, Response
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.analysis import HistoryItem, HistoryListResponse, ScanResponse
from app.services.scan_service import (
    delete_scan,
    get_history,
    get_scan_by_id,
)

router = APIRouter(prefix="/history", tags=["History"])


@router.get("", response_model=HistoryListResponse)
def list_history(
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    search: Optional[str] = Query(default=None),
    verdict: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
) -> HistoryListResponse:
    items, total = get_history(
        db, page=page, page_size=size, search=search, verdict_filter=verdict
    )

    history_items = [
        HistoryItem(
            id=str(r.id),
            verdict=r.verdict.value if hasattr(r.verdict, "value") else r.verdict,
            confidence=r.confidence,
            risk_score=r.risk_score,
            risk_level=(
                r.risk_level.value if hasattr(r.risk_level, "value") else r.risk_level
            ),
            email_preview=r.email_preview,
            subject=r.subject,
            scanned_at=r.scanned_at.isoformat(),
            processing_time_ms=r.processing_time_ms,
        )
        for r in items
    ]

    return HistoryListResponse(
        items=history_items,
        total=total,
        page=page,
        page_size=size,
    )


@router.get("/{scan_id}", response_model=HistoryItem)
def get_scan(scan_id: str, db: Session = Depends(get_db)) -> HistoryItem:
    record = get_scan_by_id(db, scan_id)
    if not record:
        raise HTTPException(status_code=404, detail="Scan not found.")
    return HistoryItem(
        id=str(record.id),
        verdict=(
            record.verdict.value if hasattr(record.verdict, "value") else record.verdict
        ),
        confidence=record.confidence,
        risk_score=record.risk_score,
        risk_level=(
            record.risk_level.value
            if hasattr(record.risk_level, "value")
            else record.risk_level
        ),
        email_preview=record.email_preview,
        subject=record.subject,
        scanned_at=record.scanned_at.isoformat(),
        processing_time_ms=record.processing_time_ms,
    )


@router.delete(
    "/{scan_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response
)
def delete_history_item(scan_id: str, db: Session = Depends(get_db)) -> Response:
    if not delete_scan(db, scan_id):
        raise HTTPException(status_code=404, detail="Scan not found.")
    return Response(status_code=status.HTTP_204_NO_CONTENT)

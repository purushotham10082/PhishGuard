"""
/api/v1/analyze — email analysis endpoints
"""
from __future__ import annotations

import logging
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.analysis import AnalyzeRequest, ScanResponse
from app.services.predictor import predictor
from app.services.scan_service import save_scan

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/analyze", tags=["Analysis"])

MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB


@router.post("/text", response_model=ScanResponse, status_code=status.HTTP_200_OK)
def analyze_text(payload: AnalyzeRequest, db: Session = Depends(get_db)) -> ScanResponse:
    """Analyse raw email text submitted as JSON."""
    result = predictor.predict(
        content  = payload.content,
        source   = payload.source,
        filename = payload.filename,
    )
    save_scan(db, result, source=payload.source, filename=payload.filename)
    return result


@router.post("/file", response_model=ScanResponse, status_code=status.HTTP_200_OK)
async def analyze_file(
    file: UploadFile = File(...),
    db:   Session    = Depends(get_db),
) -> ScanResponse:
    """Analyse an uploaded .txt or .eml file."""
    filename = file.filename or "upload"
    ext      = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

    if ext not in {"txt", "eml"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only .txt and .eml files are supported.",
        )

    raw = await file.read()
    if len(raw) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File exceeds the 5 MB limit.",
        )

    try:
        content = raw.decode("utf-8", errors="replace")
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not decode file as UTF-8.",
        )

    if len(content.strip()) < 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File content is too short to analyse.",
        )

    source = "eml" if ext == "eml" else "txt"
    result = predictor.predict(content=content, source=source, filename=filename)
    save_scan(db, result, source=source, filename=filename)
    return result

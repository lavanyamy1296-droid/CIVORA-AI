from datetime import date
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import DeadlineItem
from ..schemas import DeadlineCreateRequest, DeadlineOut, DeadlineUpdateRequest

router = APIRouter(prefix="/api/deadlines", tags=["Deadlines"])


def _days_remaining(deadline_str: str) -> Optional[int]:
    try:
        return (date.fromisoformat(deadline_str) - date.today()).days
    except ValueError:
        return None


def _serialize_deadline(row: DeadlineItem) -> DeadlineOut:
    days_left = _days_remaining(row.deadline_date)
    return DeadlineOut(
        id=row.id,
        notification_id=row.notification_id,
        title=row.title,
        deadline_date=row.deadline_date,
        days_remaining=days_left,
        urgent=(days_left is not None and days_left <= 20),
        legal_basis=row.legal_basis,
        reminder_channel=row.reminder_channel,
        reminder_days_before=row.reminder_days_before,
        is_saved=row.is_saved,
    )


@router.get("", response_model=List[DeadlineOut])
def list_deadlines(db: Session = Depends(get_db)):
    """List tracked notice deadlines sorted by upcoming date."""
    rows = db.query(DeadlineItem).order_by(DeadlineItem.deadline_date.asc()).all()
    return [_serialize_deadline(r) for r in rows]


@router.post("", response_model=DeadlineOut)
def create_or_save_deadline(payload: DeadlineCreateRequest, db: Session = Depends(get_db)):
    """Add or update a tracked deadline from an analyzed or explored notification."""
    existing = (
        db.query(DeadlineItem)
        .filter(DeadlineItem.notification_id == payload.notification_id)
        .first()
    )
    if existing:
        existing.title = payload.title
        existing.deadline_date = payload.deadline_date
        existing.legal_basis = payload.legal_basis
        existing.reminder_channel = payload.reminder_channel
        existing.reminder_days_before = payload.reminder_days_before
        existing.is_saved = payload.is_saved
        db.commit()
        db.refresh(existing)
        return _serialize_deadline(existing)

    item = DeadlineItem(
        notification_id=payload.notification_id,
        title=payload.title,
        deadline_date=payload.deadline_date,
        legal_basis=payload.legal_basis,
        reminder_channel=payload.reminder_channel,
        reminder_days_before=payload.reminder_days_before,
        is_saved=payload.is_saved,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return _serialize_deadline(item)


@router.patch("/{deadline_id}", response_model=DeadlineOut)
def update_deadline(deadline_id: int, payload: DeadlineUpdateRequest, db: Session = Depends(get_db)):
    """Update reminder channel or saved status on a deadline."""
    item = db.query(DeadlineItem).filter(DeadlineItem.id == deadline_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Deadline entry not found.")
    if payload.reminder_channel is not None:
        item.reminder_channel = payload.reminder_channel
    if payload.reminder_days_before is not None:
        item.reminder_days_before = payload.reminder_days_before
    if payload.is_saved is not None:
        item.is_saved = payload.is_saved
    db.commit()
    db.refresh(item)
    return _serialize_deadline(item)

import json
from datetime import date
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Notification
from ..schemas import MultilingualActions, MultilingualText, NotificationOut, NotificationSearchRequest

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])


def _compute_days_remaining(deadline_str: str) -> Optional[int]:
    try:
        target = date.fromisoformat(deadline_str)
        return (target - date.today()).days
    except ValueError:
        return None


def serialize_notification(row: Notification) -> NotificationOut:
    days_left = _compute_days_remaining(row.deadline_date)
    actions_dict = json.loads(row.actions_json)
    return NotificationOut(
        id=row.id,
        title=MultilingualText(en=row.title_en, kn=row.title_kn, hi=row.title_hi),
        category=row.category,
        state=row.state,
        district=row.district,
        issuing_authority=row.issuing_authority,
        publication_date=row.publication_date,
        reference_number=row.reference_number,
        survey_or_property_no=row.survey_or_property_no,
        official_source_url=row.official_source_url,
        deadline_date=row.deadline_date,
        days_remaining=days_left,
        urgent=(days_left is not None and days_left <= 20),
        legal_basis=row.legal_basis,
        simple=MultilingualText(en=row.simple_en, kn=row.simple_kn, hi=row.simple_hi),
        affected=MultilingualText(en=row.affected_en, kn=row.affected_kn, hi=row.affected_hi),
        actions=MultilingualActions(**actions_dict),
        raw_excerpt=row.raw_excerpt,
        is_demo=row.is_demo,
        is_saved=row.is_saved,
    )


@router.get("", response_model=List[NotificationOut])
def list_notifications(
    category: Optional[str] = Query(default=None),
    state: Optional[str] = Query(default=None),
    saved_only: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    """Return seeded DEMO DATA and stored notifications."""
    q = db.query(Notification)
    if category and category != "all":
        q = q.filter(Notification.category == category)
    if state and state != "all":
        q = q.filter(Notification.state == state)
    if saved_only:
        q = q.filter(Notification.is_saved.is_(True))
    rows = q.order_by(Notification.publication_date.desc()).all()
    return [serialize_notification(r) for r in rows]


@router.get("/{notification_id}", response_model=NotificationOut)
def get_notification(notification_id: str, db: Session = Depends(get_db)):
    """Fetch a single notification by ID."""
    row = db.query(Notification).filter(Notification.id == notification_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Notification not found.")
    return serialize_notification(row)


@router.post("/search", response_model=List[NotificationOut])
def search_notifications(payload: NotificationSearchRequest, db: Session = Depends(get_db)):
    """Search notifications by title, survey/property number, reference, state, district, or category."""
    q = db.query(Notification)
    if payload.category and payload.category != "all":
        q = q.filter(Notification.category == payload.category)
    if payload.state and payload.state != "all":
        q = q.filter(Notification.state == payload.state)
    if payload.district and payload.district != "all":
        q = q.filter(Notification.district == payload.district)

    term = payload.query.strip()
    if term:
        like = f"%{term}%"
        q = q.filter(
            or_(
                Notification.title_en.ilike(like),
                Notification.title_kn.ilike(like),
                Notification.title_hi.ilike(like),
                Notification.survey_or_property_no.ilike(like),
                Notification.reference_number.ilike(like),
                Notification.district.ilike(like),
                Notification.issuing_authority.ilike(like),
            )
        )

    rows = q.order_by(Notification.publication_date.desc()).all()
    return [serialize_notification(r) for r in rows]


@router.post("/{notification_id}/toggle-save", response_model=NotificationOut)
def toggle_save_notification(notification_id: str, db: Session = Depends(get_db)):
    """Toggle saved status of a notification."""
    row = db.query(Notification).filter(Notification.id == notification_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Notification not found.")
    row.is_saved = not row.is_saved
    db.commit()
    db.refresh(row)
    return serialize_notification(row)


from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from .database import Base


class Notification(Base):
    """Public notices and clearly labelled demo notices."""

    __tablename__ = "notifications"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, index=True)
    title_en: Mapped[str] = mapped_column(String(400), nullable=False)
    title_kn: Mapped[str] = mapped_column(String(400), nullable=False)
    title_hi: Mapped[str] = mapped_column(String(400), nullable=False)
    category: Mapped[str] = mapped_column(String(120), index=True, nullable=False)
    state: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    district: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    issuing_authority: Mapped[str] = mapped_column(String(300), nullable=False)
    publication_date: Mapped[str] = mapped_column(String(32), nullable=False)
    reference_number: Mapped[str] = mapped_column(String(160), nullable=False)
    survey_or_property_no: Mapped[str] = mapped_column(
        String(200), default="Not found in document"
    )
    official_source_url: Mapped[str] = mapped_column(String(500), nullable=False)
    deadline_date: Mapped[str] = mapped_column(
        String(32), default="Not found in document"
    )
    legal_basis: Mapped[str] = mapped_column(
        String(400), default="Not found in document"
    )
    simple_en: Mapped[str] = mapped_column(Text, nullable=False)
    simple_kn: Mapped[str] = mapped_column(Text, nullable=False)
    simple_hi: Mapped[str] = mapped_column(Text, nullable=False)
    affected_en: Mapped[str] = mapped_column(Text, nullable=False)
    affected_kn: Mapped[str] = mapped_column(Text, nullable=False)
    affected_hi: Mapped[str] = mapped_column(Text, nullable=False)
    actions_json: Mapped[str] = mapped_column(Text, nullable=False)
    raw_excerpt: Mapped[str] = mapped_column(Text, default="")
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    is_saved: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow
    )


class DeadlineItem(Base):
    """Legacy shared/demo deadline records."""

    __tablename__ = "deadlines"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    notification_id: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(400), nullable=False)
    deadline_date: Mapped[str] = mapped_column(String(32), nullable=False)
    legal_basis: Mapped[str] = mapped_column(String(400), nullable=False)
    reminder_channel: Mapped[str] = mapped_column(
        String(80), default="SMS + Voice"
    )
    reminder_days_before: Mapped[int] = mapped_column(Integer, default=7)
    is_saved: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow
    )


class User(Base):
    """Civora account. Never store Aadhaar numbers or authentication secrets."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False)

    mobile_number: Mapped[str] = mapped_column(
        String(15), unique=True, index=True, nullable=False
    )

    email: Mapped[Optional[str]] = mapped_column(
        String(255), unique=True, index=True, nullable=True
    )

    hashed_password: Mapped[str] = mapped_column(String(500), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    # Identity verification metadata. No Aadhaar number is stored.
    identity_status: Mapped[str] = mapped_column(
        String(30), default="not_started", nullable=False
    )
    identity_provider: Mapped[Optional[str]] = mapped_column(
        String(50), nullable=True
    )
    identity_reference: Mapped[Optional[str]] = mapped_column(
        String(120), nullable=True
    )
    identity_verified_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime, nullable=True
    )
    identity_consent_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime, nullable=True
    )
    identity_consent_version: Mapped[Optional[str]] = mapped_column(
        String(30), nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow
    )


class SavedNotification(Base):
    """Notices saved privately by individual users."""

    __tablename__ = "saved_notifications"

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True,
    )
    notification_id: Mapped[str] = mapped_column(
        ForeignKey("notifications.id", ondelete="CASCADE"),
        primary_key=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow
    )


class UserDeadline(Base):
    """Personal reminder belonging to one user."""

    __tablename__ = "user_deadlines"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "notification_id",
            name="uq_user_notification_deadline",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    notification_id: Mapped[str] = mapped_column(
        String(64), index=True, nullable=False
    )
    title: Mapped[str] = mapped_column(String(400), nullable=False)
    deadline_date: Mapped[str] = mapped_column(String(32), nullable=False)
    legal_basis: Mapped[str] = mapped_column(String(400), default="")
    reminder_channel: Mapped[str] = mapped_column(String(80), default="SMS + Voice")
    reminder_days_before: Mapped[int] = mapped_column(Integer, default=7)
    is_saved: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow
    )

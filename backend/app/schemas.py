from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime

class MultilingualText(BaseModel):
    en: str
    kn: str
    hi: str


class MultilingualActions(BaseModel):
    en: List[str]
    kn: List[str]
    hi: List[str]


class NotificationOut(BaseModel):
    id: str
    title: MultilingualText
    category: str
    state: str
    district: str
    issuing_authority: str
    publication_date: str
    reference_number: str
    survey_or_property_no: str
    official_source_url: str
    deadline_date: str
    days_remaining: Optional[int] = None
    urgent: bool = False
    legal_basis: str
    simple: MultilingualText
    affected: MultilingualText
    actions: MultilingualActions
    raw_excerpt: str = ""
    is_demo: bool = True
    is_saved: bool = False


class NotificationSearchRequest(BaseModel):
    query: str = Field(default="", max_length=200)
    category: str = Field(default="all", max_length=120)
    state: str = Field(default="all", max_length=100)
    district: str = Field(default="all", max_length=100)


class ExplainRequest(BaseModel):
    text: str = Field(..., min_length=15, max_length=25000)
    language: str = Field(default="en", pattern="^(en|kn|hi)$")


class TranslateRequest(BaseModel):
    text: str = Field(..., min_length=3, max_length=15000)
    target_language: str = Field(..., pattern="^(en|kn|hi)$")


class StructuredAnalysis(BaseModel):
    notice_title: str
    issuing_authority: str
    notice_category: str
    publication_date: str
    important_names_and_references: str
    survey_or_property_numbers: str
    simple_english: str
    kannada_explanation: str
    hindi_explanation: str
    who_may_be_affected: str
    required_actions: List[str]
    applicable_deadlines: str
    official_legal_references: str
    extracted_text_preview: str
    ai_provider_mode: str
    uncertainty_note: str


class DeadlineCreateRequest(BaseModel):
    notification_id: str = Field(..., min_length=1, max_length=64)
    title: str = Field(..., min_length=3, max_length=400)
    deadline_date: str = Field(..., min_length=4, max_length=32)
    legal_basis: str = Field(default="As stated in notification", max_length=400)
    reminder_channel: str = Field(default="Voice + SMS (7 days before)", max_length=80)
    reminder_days_before: int = Field(default=7, ge=1, le=60)
    is_saved: bool = True


class DeadlineUpdateRequest(BaseModel):
    reminder_channel: Optional[str] = Field(default=None, max_length=80)
    reminder_days_before: Optional[int] = Field(default=None, ge=1, le=60)
    is_saved: Optional[bool] = None


class DeadlineOut(BaseModel):
    id: int
    notification_id: str
    title: str
    deadline_date: str
    days_remaining: Optional[int] = None
    urgent: bool = False
    legal_basis: str
    reminder_channel: str
    reminder_days_before: int
    is_saved: bool


class ObjectionGenerateRequest(BaseModel):
    citizen_name: str = Field(..., min_length=2, max_length=150)
    address: str = Field(..., min_length=5, max_length=400)
    notice_reference_number: str = Field(..., min_length=2, max_length=160)
    property_or_survey_number: str = Field(..., min_length=1, max_length=200)
    reason_for_objection: str = Field(..., min_length=5, max_length=1500)
    supporting_details: str = Field(default="", max_length=2000)
    issuing_authority: str = Field(default="The Competent Authority / Special Land Acquisition Officer", max_length=300)
    language: str = Field(default="en", pattern="^(en|kn|hi)$")


class ObjectionGenerateResponse(BaseModel):
    draft_letter: str
    disclaimer: str
    ai_provider_mode: str


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    language: str = Field(default="en", pattern="^(en|kn|hi)$")
    context_notice_id: Optional[str] = None


class ChatResponse(BaseModel):
    reply: str
    spoken_summary: str
    suggested_action: Optional[str] = None
    ai_provider_mode: str


# ==========================================
# CIVORA AI - AUTHENTICATION SCHEMAS
# ==========================================

from pydantic import EmailStr, ConfigDict


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    mobile_number: str = Field(..., min_length=10, max_length=15)
    password: str = Field(..., min_length=8, max_length=128)
    email: Optional[EmailStr] = None


class LoginRequest(BaseModel):
    mobile_number: str = Field(..., min_length=10, max_length=15)
    password: str = Field(..., min_length=8, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: int
    name: str
    mobile_number: str
    email: Optional[str] = None
    is_active: bool

    identity_status: str = "not_started"
    identity_provider: Optional[str] = None
    identity_reference: Optional[str] = None
    identity_verified_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class IdentityDemoRequest(BaseModel):
    consent: bool
    demo_acknowledged: bool


class IdentityStatusOut(BaseModel):
    identity_status: str
    identity_provider: Optional[str] = None
    identity_reference: Optional[str] = None
    identity_verified_at: Optional[datetime] = None
    message: str
    is_real_uidai_verification: bool = False
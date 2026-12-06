from fastapi import APIRouter

from ..schemas import ObjectionGenerateRequest, ObjectionGenerateResponse
from ..services.ai_service import generate_objection_draft

router = APIRouter(prefix="/api/objections", tags=["Objection Letters"])


@router.post("/generate", response_model=ObjectionGenerateResponse)
def generate_objection(payload: ObjectionGenerateRequest):
    """Generate an editable AI draft objection letter requiring human review."""
    result = generate_objection_draft(
        citizen_name=payload.citizen_name,
        address=payload.address,
        notice_reference_number=payload.notice_reference_number,
        property_or_survey_number=payload.property_or_survey_number,
        reason_for_objection=payload.reason_for_objection,
        supporting_details=payload.supporting_details,
        issuing_authority=payload.issuing_authority,
        language=payload.language,
    )
    return ObjectionGenerateResponse(**result)

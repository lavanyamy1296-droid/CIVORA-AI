from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Notification
from ..schemas import ChatRequest, ChatResponse, ExplainRequest, StructuredAnalysis, TranslateRequest
from ..services.ai_service import analyze_notice_text, answer_citizen_chat, translate_explanation
from ..services.ocr_service import extract_text_from_upload

router = APIRouter(prefix="/api/analyze", tags=["AI Notice Analyzer"])


@router.post("/upload", response_model=StructuredAnalysis)
async def upload_and_analyze_notice(file: UploadFile = File(...)):
    """
    Upload a PDF, JPG, PNG, or TXT notice.
    Extracts text via PDF parser/OCR and runs grounded Gemini AI analysis without persisting sensitive files.
    """
    extracted_text, _method = await extract_text_from_upload(file)
    result = analyze_notice_text(extracted_text)
    return StructuredAnalysis(**result)


@router.post("/explain", response_model=StructuredAnalysis)
def explain_notice_text(payload: ExplainRequest):
    """Analyze raw notice text pasted or selected from a notification."""
    result = analyze_notice_text(payload.text)
    return StructuredAnalysis(**result)


@router.post("/translate")
def translate_notice_text(payload: TranslateRequest):
    """Translate an explanation into English (en), Kannada (kn), or Hindi (hi)."""
    return translate_explanation(payload.text, payload.target_language)


@router.post("/chat", response_model=ChatResponse)
def chat_with_civora(payload: ChatRequest, db: Session = Depends(get_db)):
    """Voice-and-text civic assistant grounded in notice context."""
    context_text = ""
    if payload.context_notice_id:
        row = db.query(Notification).filter(Notification.id == payload.context_notice_id).first()
        if row:
            context_text = f"{row.title_en}\n{row.simple_en}\nDeadline: {row.deadline_date}\nLegal Basis: {row.legal_basis}"
    result = answer_citizen_chat(payload.message, payload.language, context_text=context_text)
    return ChatResponse(**result)

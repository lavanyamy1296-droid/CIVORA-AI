import json
import re
from typing import Any, Dict, Optional

from ..config import get_settings

NOT_FOUND = "Not found in document"


def _has_live_gemini_key() -> bool:
    key = (get_settings().gemini_api_key or "").strip()
    return bool(key) and key != "your_gemini_api_key_here"


def _call_gemini_json(prompt: str) -> Optional[Dict[str, Any]]:
    """Invoke Gemini API expecting JSON output. Returns None if key missing or call fails."""
    if not _has_live_gemini_key():
        return None
    try:
        from google import genai
        from google.genai import types

        settings = get_settings()
        client = genai.Client(api_key=settings.gemini_api_key)
        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.2,
            ),
        )
        raw = (response.text or "").strip()
        if raw.startswith("```"):
            raw = re.sub(r"^```(?:json)?|```$", "", raw, flags=re.MULTILINE).strip()
        return json.loads(raw)
    except Exception:
        return None


def _call_gemini_text(prompt: str) -> Optional[str]:
    """Invoke Gemini API expecting plain text output."""
    if not _has_live_gemini_key():
        return None
    try:
        from google import genai
        from google.genai import types

        settings = get_settings()
        client = genai.Client(api_key=settings.gemini_api_key)
        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config=types.GenerateContentConfig(temperature=0.25),
        )
        return (response.text or "").strip()
    except Exception:
        return None


def _extract_regex(pattern: str, text: str) -> str:
    match = re.search(pattern, text, flags=re.IGNORECASE | re.MULTILINE)
    if match:
        val = match.group(1).strip()
        return val if val else NOT_FOUND
    return NOT_FOUND


def _fallback_structured_analysis(text: str) -> Dict[str, Any]:
    """
    Deterministic, strictly grounded extraction when GEMINI_API_KEY is not configured.
    Never fabricates missing fields—returns 'Not found in document' when absent.
    """
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    title = lines[0][:200] if lines else NOT_FOUND

    authority = _extract_regex(
        r"(?:issuing authority|issued by|office of(?: the)?|department of)[:\s-]+([^\n]{4,140})",
        text,
    )
    pub_date = _extract_regex(
        r"(?:publication date|published on|dated?)[:\s-]+([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{2,4}|[0-9]{4}-[0-9]{2}-[0-9]{2}|[0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4})",
        text,
    )
    survey = _extract_regex(
        r"(?:survey\s*no\.?|sy\.?\s*no\.?|property\s*(?:id|no\.?))[:\s-]*([A-Za-z0-9/_-]{2,30}(?:\s*,\s*[A-Za-z0-9/_-]{2,30})*)",
        text,
    )
    ref_no = _extract_regex(
        r"(?:ref(?:erence)?\s*no\.?|notification\s*no\.?)[:\s-]*([^\n]{3,100})",
        text,
    )
    deadline = _extract_regex(
        r"(?:deadline|last date|within\s+\d+\s+days|before|on or before)[:\s-]*([^\n]{4,120})",
        text,
    )
    legal_ref = _extract_regex(
        r"(section\s+\d+[^\n.]{0,120}(?:act|rules|20\d{2}|19\d{2})?)",
        text,
    )

    lower = text.lower()
    if "land acquisition" in lower or "highway" in lower or "survey no" in lower:
        category = "Land Acquisition"
    elif "property" in lower or "khata" in lower or "tax" in lower:
        category = "Property Notices"
    elif "ration" in lower or "nfsa" in lower:
        category = "Ration Card"
    elif "scholarship" in lower or "student" in lower:
        category = "Scholarships"
    elif "metro" in lower or "road" in lower or "development" in lower:
        category = "Public Development Projects"
    else:
        category = "Other Government Notices"

    summary_snippet = " ".join(lines[:4])[:420]
    simple_en = (
        f"Summary based strictly on the uploaded text: {summary_snippet}. "
        + (f"Referenced parcel/property: {survey}. " if survey != NOT_FOUND else "")
        + (f"Deadline mentioned: {deadline}." if deadline != NOT_FOUND else "No explicit deadline date was detected in the extracted text; verify the full official gazette.")
    )

    simple_kn = (
        f"ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ದಾಖಲೆಯ ಸಾರಾಂಶ ({category}): "
        + (f"ಸರ್ವೆ/ಆಸ್ತಿ ಸಂಖ್ಯೆ: {survey}. " if survey != NOT_FOUND else "ಸರ್ವೆ ಸಂಖ್ಯೆ ದಾಖಲೆಯಲ್ಲಿ ಕಂಡುಬಂದಿಲ್ಲ. ")
        + (f"ಕೊನೆಯ ದಿನಾಂಕ: {deadline}. " if deadline != NOT_FOUND else "ನಿರ್ದಿಷ್ಟ ಕೊನೆಯ ದಿನಾಂಕ ದಾಖಲೆಯಲ್ಲಿ ಕಂಡುಬಂದಿಲ್ಲ. ")
        + "ದಯವಿಟ್ಟು ಅಧಿಕೃತ ಪ್ರಕಟಣೆಯನ್ನು ಪರಿಶೀಲಿಸಿ."
    )

    simple_hi = (
        f"अपलोड किए गए दस्तावेज़ का सरल सार ({category}): "
        + (f"सर्वे/संपत्ति संख्या: {survey}. " if survey != NOT_FOUND else "दस्तावेज़ में सर्वे नंबर नहीं मिला। ")
        + (f"उल्लिखित अंतिम तिथि: {deadline}. " if deadline != NOT_FOUND else "दस्तावेज़ में स्पष्ट अंतिम तिथि नहीं मिली। ")
        + "कृपया पूर्ण आधिकारिक सूचना से मिलान करें।"
    )

    actions = [
        "Verify whether your name, survey number, or property ID appears in the full official notification.",
        "Keep copies of ownership/identity records ready for verification.",
    ]
    if deadline != NOT_FOUND:
        actions.append(f"Act before the mentioned timeline ({deadline}) and retain acknowledgment receipts.")

    return {
        "notice_title": title,
        "issuing_authority": authority,
        "notice_category": category,
        "publication_date": pub_date,
        "important_names_and_references": ref_no,
        "survey_or_property_numbers": survey,
        "simple_english": simple_en,
        "kannada_explanation": simple_kn,
        "hindi_explanation": simple_hi,
        "who_may_be_affected": "Persons, landowners, property holders, or applicants referenced in the uploaded notice.",
        "required_actions": actions,
        "applicable_deadlines": deadline,
        "official_legal_references": legal_ref,
        "extracted_text_preview": text[:1200],
        "ai_provider_mode": "grounded-local-fallback (set GEMINI_API_KEY in backend/.env for live Gemini synthesis)",
        "uncertainty_note": (
            "Analysis generated using local grounded extraction because GEMINI_API_KEY is not configured. "
            "Fields absent from the uploaded text are marked 'Not found in document'."
        ),
    }


def analyze_notice_text(text: str) -> Dict[str, Any]:
    """Analyze extracted notice text using Gemini API with strict anti-hallucination prompting."""
    prompt = f"""
You are CIVORA AI, a government notification accessibility assistant for Indian citizens.
Analyze ONLY the document text below. NEVER invent or guess missing facts, dates, survey numbers, legal sections, or authorities.
If a detail is missing from the text, write exactly "Not found in document".

Return valid JSON with these exact keys:
- notice_title (string)
- issuing_authority (string)
- notice_category (one of: "Land Acquisition", "Property Notices", "Ration Card", "Scholarships", "Public Development Projects", "Other Government Notices")
- publication_date (string)
- important_names_and_references (string)
- survey_or_property_numbers (string)
- simple_english (plain, easy-to-understand explanation for an ordinary citizen)
- kannada_explanation (clear natural Kannada explanation)
- hindi_explanation (clear natural Hindi explanation)
- who_may_be_affected (string)
- required_actions (array of 2-4 concrete next-step strings grounded in the notice)
- applicable_deadlines (string, use only dates/timelines explicitly stated or "Not found in document")
- official_legal_references (string)
- uncertainty_note (note any unclear/missing text or state "All extracted fields were found in the supplied text.")

DOCUMENT TEXT:
\"\"\"
{text[:14000]}
\"\"\"
"""
    gemini_result = _call_gemini_json(prompt)
    if gemini_result:
        required_keys = [
            "notice_title",
            "issuing_authority",
            "notice_category",
            "publication_date",
            "important_names_and_references",
            "survey_or_property_numbers",
            "simple_english",
            "kannada_explanation",
            "hindi_explanation",
            "who_may_be_affected",
            "required_actions",
            "applicable_deadlines",
            "official_legal_references",
            "uncertainty_note",
        ]
        for k in required_keys:
            if k not in gemini_result or not gemini_result[k]:
                gemini_result[k] = [] if k == "required_actions" else NOT_FOUND
        if not isinstance(gemini_result["required_actions"], list):
            gemini_result["required_actions"] = [str(gemini_result["required_actions"])]
        gemini_result["extracted_text_preview"] = text[:1200]
        gemini_result["ai_provider_mode"] = "gemini-live"
        return gemini_result

    return _fallback_structured_analysis(text)


def translate_explanation(text: str, target_language: str) -> Dict[str, str]:
    """Translate notice explanation cleanly into English, Kannada, or Hindi."""
    lang_names = {"en": "simple English", "kn": "natural spoken Kannada", "hi": "simple natural Hindi"}
    target_name = lang_names.get(target_language, "simple English")

    prompt = (
        f"Translate and simplify the following civic notice explanation into {target_name} "
        "so that a non-lawyer or low-literacy citizen can easily understand it when read aloud. "
        "Do not add new facts, dates, or legal rules.\n\n"
        f"TEXT:\n{text[:8000]}"
    )
    live = _call_gemini_text(prompt)
    if live:
        return {"translated_text": live, "language": target_language, "ai_provider_mode": "gemini-live"}

    prefix = {
        "en": "[Simple English] ",
        "kn": "[ಕನ್ನಡ ಸಾರಾಂಶ — ಲೈವ್ ಅನುವಾದಕ್ಕಾಗಿ GEMINI_API_KEY ಸೇರಿಸಿ] ",
        "hi": "[हिंदी सारांश — लाइव अनुवाद के लिए GEMINI_API_KEY जोड़ें] ",
    }[target_language]
    return {
        "translated_text": prefix + text,
        "language": target_language,
        "ai_provider_mode": "grounded-local-fallback",
    }


def generate_objection_draft(
    citizen_name: str,
    address: str,
    notice_reference_number: str,
    property_or_survey_number: str,
    reason_for_objection: str,
    supporting_details: str,
    issuing_authority: str,
    language: str = "en",
) -> Dict[str, str]:
    """Generate an editable draft objection letter grounded strictly in user-supplied fields."""
    lang_label = {"en": "English", "kn": "Kannada", "hi": "Hindi"}.get(language, "English")

    prompt = f"""
Draft a respectful, formal citizen objection letter in {lang_label} based ONLY on the facts provided below.
Do NOT invent statutory sections, court precedents, or facts not listed below.
End with a clear note stating this is an AI-generated draft requiring human and legal review.

Issuing Authority: {issuing_authority}
Citizen Name: {citizen_name}
Address: {address}
Notice Reference Number: {notice_reference_number}
Property / Survey Number: {property_or_survey_number}
Reason for Objection: {reason_for_objection}
Supporting Details: {supporting_details or "None provided"}
"""
    live = _call_gemini_text(prompt)
    disclaimer = "AI-GENERATED DRAFT — REQUIRES HUMAN & LEGAL REVIEW BEFORE OFFICIAL SUBMISSION."

    if live:
        return {"draft_letter": live, "disclaimer": disclaimer, "ai_provider_mode": "gemini-live"}

    draft = (
        f"To,\n{issuing_authority}\n\n"
        f"Subject: Formal Objection / Representation regarding Notice Ref. {notice_reference_number} "
        f"({property_or_survey_number})\n\n"
        f"Respected Sir / Madam,\n\n"
        f"I, {citizen_name}, residing at {address}, respectfully submit this objection concerning the notice "
        f"bearing reference number {notice_reference_number} in relation to property/survey parcel {property_or_survey_number}.\n\n"
        f"Grounds for Objection:\n{reason_for_objection}\n\n"
        f"Supporting Details:\n{supporting_details or 'Supporting ownership and field records will be produced during verification.'}\n\n"
        f"I kindly request that my objection be taken on record, a joint field verification / personal hearing be granted, "
        f"and no adverse final order be passed without considering this representation.\n\n"
        f"Yours faithfully,\n{citizen_name}\n"
        f"Address: {address}\n\n"
        f"---\n[{disclaimer}]"
    )
    return {"draft_letter": draft, "disclaimer": disclaimer, "ai_provider_mode": "grounded-local-fallback"}


def answer_citizen_chat(message: str, language: str, context_text: str = "") -> Dict[str, str]:
    """Voice-friendly & low-literacy-friendly AI assistant."""
    lang_name = {"en": "very simple English", "kn": "very simple spoken Kannada", "hi": "very simple spoken Hindi"}.get(
        language, "very simple English"
    )

    prompt = f"""
You are Civora Sahayak, a warm, clear civic assistant helping ordinary and low-literacy Indian citizens understand government notices.
Reply in {lang_name} using short, clear sentences suitable for reading aloud via text-to-speech.
Never invent legal deadlines or fake facts. If unsure, advise checking the original notice or consulting a legal aid clinic.

Notice Context (if any):
{context_text[:4000]}

Citizen Question:
{message}
"""
    live = _call_gemini_text(prompt)
    if live:
        return {
            "reply": live,
            "spoken_summary": live,
            "suggested_action": "Open AI Notice Analyzer or Objection Letter if you need to act.",
            "ai_provider_mode": "gemini-live",
        }

    q = message.lower()
    if any(w in q for w in ["road", "land", "survey", "acquisition", "ಜಮೀನು", "ರಸ್ತೆ", "रस्त", "ज़मीन", "भूमि"]):
        replies = {
            "en": "A preliminary land or road notice is not final land takeover. Check if your Survey Number is listed and file written objections within the timeline stated in the notice (for example, 60 days under Section 15 of the 2013 Land Acquisition Act).",
            "kn": "ಪ್ರಾಥಮಿಕ ರಸ್ತೆ ಅಥವಾ ಭೂಸ್ವಾಧೀನ ನೋಟಿಸ್ ಅಂತಿಮ ಆದೇಶವಲ್ಲ. ನಿಮ್ಮ ಸರ್ವೆ ನಂಬರ್ ಪಟ್ಟಿಯಲ್ಲಿದೆಯೇ ನೋಡಿ ಮತ್ತು ನೋಟಿಸ್‌ನಲ್ಲಿರುವ ಗಡುವಿನೊಳಗೆ (ಉದಾಹರಣೆಗೆ 2013ರ ಕಾಯ್ದೆಯ ಸೆಕ್ಷನ್ 15ರಡಿ 60 ದಿನಗಳಲ್ಲಿ) ಲಿಖಿತ ಆಕ್ಷೇಪಣೆ ಸಲ್ಲಿಸಿ.",
            "hi": "सड़क या भूमि अधिग्रहण का प्रारंभिक नोटिस अंतिम कब्ज़ा नहीं होता। जाँचें कि क्या आपका सर्वे नंबर सूची में है और नोटिस में दी गई समय-सीमा (जैसे 2013 अधिनियम की धारा 15 के तहत 60 दिन) के भीतर लिखित आपत्ति दर्ज करें।",
        }
        action = "explorer"
    elif any(w in q for w in ["deadline", "day", "time", "last date", "ದಿನ", "ಗಡುವು", "दिन", "तारीख"]):
        replies = {
            "en": "Different notices have different legal deadlines. Open the Deadline Tracker tab to see exact days remaining and the legal basis for each notice.",
            "kn": "ಪ್ರತಿ ನೋಟಿಸ್‌ಗೂ ಬೇರೆ ಬೇರೆ ಕಾನೂನು ಗಡುವು ಇರುತ್ತದೆ. ಬಾಕಿ ಇರುವ ದಿನಗಳನ್ನು ನೋಡಲು 'ಗಡುವುಗಳು' (Deadlines) ಪುಟವನ್ನು ತೆರೆಯಿರಿ.",
            "hi": "हर नोटिस की समय-सीमा अलग होती है। बचे हुए दिन और कानूनी आधार देखने के लिए 'समय-सीमा' (Deadlines) पेज खोलें।",
        }
        action = "deadlines"
    elif any(w in q for w in ["objection", "letter", "draft", "write", "ಆಕ್ಷೇಪಣೆ", "ಪತ್ರ", "आपत्ति", "पत्र"]):
        replies = {
            "en": "Open the Objection Letter tab. Enter your name, address, notice number, and survey number to generate an editable draft you can download and review.",
            "kn": "'ಆಕ್ಷೇಪಣೆ ಪತ್ರ' ಪುಟವನ್ನು ತೆರೆಯಿರಿ. ನಿಮ್ಮ ಹೆಸರು, ವಿಳಾಸ ಮತ್ತು ಸರ್ವೆ ನಂಬರ್ ಹಾಕಿ ತಿದ್ದುಪಡಿ ಮಾಡಬಹುದಾದ ಪತ್ರವನ್ನು ಪಡೆಯಿರಿ.",
            "hi": "'आपत्ति पत्र' पेज खोलें। अपना नाम, पता और सर्वे नंबर भरकर तुरंत संपादन योग्य ड्राफ्ट बनाएँ और डाउनलोड करें।",
        }
        action = "objection"
    else:
        replies = {
            "en": "You can upload a PDF or photo of your government notice in the AI Notice Analyzer, or tap any speaker button to hear a simple voice explanation in English, Kannada, or Hindi.",
            "kn": "ನಿಮ್ಮ ನೋಟಿಸ್ ಫೋಟೋ ಅಥವಾ PDF ಅನ್ನು 'AI ವಿಶ್ಲೇಷಕ'ದಲ್ಲಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ, ಅಥವಾ ಕನ್ನಡದಲ್ಲಿ ಕೇಳಲು ಸ್ಪೀಕರ್ ಬಟನ್ ಒತ್ತಿರಿ.",
            "hi": "आप 'AI विश्लेषक' में अपने नोटिस की फोटो या PDF अपलोड कर सकते हैं, या हिंदी में सुनने के लिए स्पीकर बटन दबा सकते हैं।",
        }
        action = "analyzer"

    reply_text = replies.get(language, replies["en"])
    return {
        "reply": reply_text,
        "spoken_summary": reply_text,
        "suggested_action": action,
        "ai_provider_mode": "grounded-local-fallback",
    }

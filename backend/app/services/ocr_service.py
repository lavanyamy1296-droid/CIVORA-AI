import io
from pathlib import Path

from fastapi import HTTPException, UploadFile
from PIL import Image
from pypdf import PdfReader
import pymupdf
import pytesseract

from ..config import get_settings


ALLOWED_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png", ".txt"}

TESSERACT_PATH = Path(
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)

if TESSERACT_PATH.exists():
    pytesseract.pytesseract.tesseract_cmd = str(TESSERACT_PATH)


def get_ocr_languages():
    """Use the installed English, Kannada and Hindi language models."""
    try:
        available = set(pytesseract.get_languages(config=""))
        languages = [
            lang for lang in ("eng", "kan", "hin")
            if lang in available
        ]

        if not languages:
            raise RuntimeError("No Tesseract language data is installed.")

        return "+".join(languages)

    except Exception as exc:
        raise RuntimeError(
            "Tesseract OCR is unavailable or its language files are missing. "
            "Install Tesseract and its English language data. "
            f"Details: {exc}"
        ) from exc


def run_ocr(image: Image.Image) -> str:
    """Recognize text in an image using installed language models."""
    languages = get_ocr_languages()

    return pytesseract.image_to_string(
        image,
        lang=languages,
        config="--oem 1 --psm 6"
    ).strip()


def pdf_page_to_image(page) -> Image.Image:
    """Render a PDF page as a high-resolution PIL image."""
    pix = page.get_pixmap(
        matrix=pymupdf.Matrix(2, 2),
        alpha=False
    )

    return Image.frombytes(
        "RGB",
        (pix.width, pix.height),
        pix.samples
    )


async def extract_text_from_upload(file: UploadFile) -> tuple[str, str]:
    """
    Extract text from TXT, images and PDFs.
    Scanned PDF pages automatically use Tesseract OCR.
    Returns (extracted_text, extraction_method).
    """

    settings = get_settings()
    filename = file.filename or "uploaded_notice"
    ext = Path(filename).suffix.lower()

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported format. Upload PDF, JPG, PNG or TXT."
        )

    raw_bytes = await file.read()

    max_bytes = settings.max_upload_mb * 1024 * 1024

    if not raw_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    if len(raw_bytes) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds the {settings.max_upload_mb} MB limit."
        )

    # Plain text
    if ext == ".txt":
        text = raw_bytes.decode("utf-8", errors="replace").strip()

        if not text:
            raise HTTPException(
                status_code=422,
                detail="Text file contains no readable text."
            )

        return text, "plain-text"

    # PDF: try selectable text first, then OCR scanned pages.
    if ext == ".pdf":
        try:
            reader = PdfReader(io.BytesIO(raw_bytes))

            if reader.is_encrypted:
                raise HTTPException(
                    status_code=422,
                    detail="This PDF is password-protected. Upload an unlocked PDF."
                )

            extracted_pages = [
                (page.extract_text() or "").strip()
                for page in reader.pages
            ]

        except HTTPException:
            raise
        except Exception as exc:
            raise HTTPException(
                status_code=422,
                detail=f"Could not read PDF file: {exc}"
            ) from exc

        # If every page already contains sufficient text,
        # avoid unnecessary OCR.
        if extracted_pages and all(len(text) >= 80 for text in extracted_pages):
            text = "\n\n".join(extracted_pages).strip()
            return text, "pdf-text-extraction"

        # Some pages may contain text while others are scanned.
        # OCR pages that have little or no selectable text.
        try:
            results = []

            with pymupdf.open(stream=raw_bytes, filetype="pdf") as document:

                if len(document) != len(extracted_pages):
                    raise ValueError("PDF page count mismatch.")

                for index, page in enumerate(document):
                    page_text = extracted_pages[index]

                    if len(page_text) < 80:
                        image = pdf_page_to_image(page)
                        ocr_text = run_ocr(image)

                        # Keep whichever extraction gives more text.
                        if len(ocr_text) > len(page_text):
                            page_text = ocr_text

                    if page_text:
                        results.append(
                            f"--- Page {index + 1} ---\n{page_text}"
                        )

            final_text = "\n\n".join(results).strip()

            if not final_text:
                raise HTTPException(
                    status_code=422,
                    detail=(
                        "No readable text could be extracted from this PDF. "
                        "Check its image quality and Tesseract language files."
                    )
                )

            return final_text, "pdf-text-and-ocr"

        except HTTPException:
            raise
        except Exception as exc:
            raise HTTPException(
                status_code=422,
                detail=f"Scanned PDF OCR failed: {exc}"
            ) from exc

    # JPG / JPEG / PNG image OCR
    try:
        image = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
        text = run_ocr(image)

        if not text:
            raise HTTPException(
                status_code=422,
                detail="OCR found no readable text in this image."
            )

        return text, "tesseract-ocr"

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=422,
            detail=f"Image OCR failed: {exc}"
        ) from exc

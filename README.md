# CIVORA AI – DEEMED SERVED

> **FIND. UNDERSTAND. ACT.**  
> *"Because being informed should be everyone's right, not a privilege."*

CIVORA AI is an AI-powered government notification accessibility platform built to bridge the communication gap between government authorities and citizens—especially farmers, property owners, students, and low-literacy citizens.

## Key Capabilities

- **6 Complete Pages**:
  1. **Landing Page**: Hero, `FIND → UNDERSTAND → ACT`, verified statutory context (Section 15, RFCTLARR Act 2013), citizen benefits, and Easy Voice Mode.
  2. **Citizen Dashboard**: Search bar, 6 notification categories, recent & saved notifications, urgent deadlines, and quick upload.
  3. **Notification Explorer (`DEMO DATA`)**: Search by title, survey/property number, reference number, category, state, and district.
  4. **AI Notice Analyzer**: Upload PDF, JPG, PNG, or TXT (or load 1-click demo samples) for OCR/PDF text extraction and structured Gemini AI breakdown in **English**, **Kannada (ಕನ್ನಡ)**, and **Hindi (हिन्दी)**. Missing fields honestly return `"Not found in document"`.
  5. **Deadline Tracker**: Tracks extracted statutory deadlines, days remaining, urgent highlights, and customizable alert preferences.
  6. **AI Objection Letter Generator**: Generates editable objection drafts with copy and PDF download (`jsPDF`), clearly marked as requiring human/legal review.
- **Full Multilingual UI Switching (`EN` / `ಕನ್ನಡ` / `हिन्दी`)**: Translates the entire frontend interface, categories, and voice playback.
- **Voice Accessibility & Easy Mode**: Built-in Web Speech API read-aloud (`en-IN`, `kn-IN`, `hi-IN`), voice input microphone, and **Civora Sahayak** floating AI voice & text chatbot.
- **Dark & Light Mode**: Navy blue & teal government-tech design system.

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React, Framer Motion, jsPDF
- **Backend**: Python FastAPI, SQLAlchemy, Pydantic v2
- **Database**: SQLite (`sqlite:///./civora.db`) for local development; switch `DATABASE_URL` in `.env` for PostgreSQL
- **AI & OCR**: Google Gemini API (`google-genai`), `pypdf`, `Pillow` + `pytesseract` (with grounded local fallback if `GEMINI_API_KEY` is not yet configured)

## Project Structure

```text
civora-ai/
├── .env.example
├── README.md
├── start-dev.ps1
├── sample-notices/
│   └── sample_nh275_land_acquisition.txt
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   └── app/
│       ├── main.py
│       ├── config.py
│       ├── database.py
│       ├── models.py
│       ├── schemas.py
│       ├── seed.py
│       ├── routers/
│       │   ├── notifications.py
│       │   ├── analyze.py
│       │   ├── deadlines.py
│       │   └── objections.py
│       └── services/
│           ├── ai_service.py
│           └── ocr_service.py
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx
        ├── i18n/translations.js
        ├── utils/api.js
        ├── utils/speech.js
        ├── components/
        └── pages/
```

## Setup & Local Installation

### 1. Open in VS Code
```powershell
code C:\ai-projects\civora-ai
```

### 2. Configure Environment Variables
Copy `backend\.env.example` to `backend\.env` and add your Gemini API key:
```powershell
Copy-Item backend\.env.example backend\.env
```
Edit `backend\.env`:
```env
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
DATABASE_URL=sqlite:///./civora.db
```
> Never place `GEMINI_API_KEY` in frontend code.

### 3. Run the Backend (FastAPI)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
API docs are available at `http://127.0.0.1:8000/docs`.

### 4. Run the Frontend (React + Vite)
In a second terminal:
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Optional: Tesseract OCR for Scanned JPG/PNG Notices
- PDF text extraction works out of the box via `pypdf`.
- For scanned JPG/PNG OCR, install Tesseract OCR on Windows and ensure `tesseract.exe` is on your `PATH`.

## API Endpoints

- `GET /api/health`
- `GET /api/notifications`
- `GET /api/notifications/{id}`
- `POST /api/notifications/search`
- `POST /api/notifications/{id}/toggle-save`
- `POST /api/analyze/upload`
- `POST /api/analyze/explain`
- `POST /api/analyze/translate`
- `POST /api/analyze/chat`
- `GET /api/deadlines`
- `POST /api/deadlines`
- `PATCH /api/deadlines/{id}`
- `POST /api/objections/generate`

## Legal Disclaimer

CIVORA AI provides simplified explanations and AI-generated drafts for citizen accessibility and hackathon demonstration purposes only. Sample records are labeled `DEMO DATA`. It is not an official government portal and does not constitute formal legal advice.

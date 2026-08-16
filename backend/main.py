import os
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.services.ai_classifier import classify_with_gemini
from backend.services.fallback_classifier import classify_with_rules
from backend.services.pdf_service import extract_pdf_text
from backend.services.youtube_service import extract_youtube_id


BASE_DIR = Path(__file__).resolve().parent.parent

app = FastAPI(
    title="OsteoSafe API",
    description="AI-assisted exercise safety decision support for osteoporosis-friendly movement.",
    version="1.0.0",
)

# Same-origin deployment is the normal setup. CORS also makes local frontend testing easy.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/css", StaticFiles(directory=BASE_DIR / "css"), name="css")
app.mount("/js", StaticFiles(directory=BASE_DIR / "js"), name="js")
app.mount("/data", StaticFiles(directory=BASE_DIR / "data"), name="data")


class ClassifyRequest(BaseModel):
    text: str = Field(min_length=1, max_length=30000)


class YouTubeRequest(BaseModel):
    url: str = Field(min_length=5, max_length=500)
    transcript: str = Field(default="", max_length=30000)


def classify(text: str) -> dict:
    """Use Gemini when configured; otherwise use the deterministic demo rules."""
    text = text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Nothing to classify.")

    try:
        result = classify_with_gemini(text)
        result["engine"] = "Gemini 2.5 Flash-Lite"
        return result
    except Exception as exc:
        # The app remains usable without an API key or when the AI provider is unavailable.
        fallback = classify_with_rules(text)
        fallback["engine"] = "Local safety rule fallback"
        fallback["ai_error"] = str(exc)[:300]
        return fallback


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "ai_configured": bool(os.getenv("GEMINI_API_KEY")),
    }


@app.post("/api/classify")
def classify_text(payload: ClassifyRequest):
    return classify(payload.text)


@app.post("/api/classify-pdf")
async def classify_pdf(file: UploadFile = File(...)):
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Please upload a PDF file.")

    data = await file.read()

    # Keep uploads small enough for a free-tier hackathon deployment.
    if len(data) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="PDF is too large. Maximum size is 10 MB.")

    text = extract_pdf_text(data)

    if not text.strip():
        raise HTTPException(
            status_code=422,
            detail="No selectable text was found in this PDF. For a scanned PDF, paste the routine text manually.",
        )

    return classify(text[:30000])


@app.post("/api/classify-youtube")
def classify_youtube(payload: YouTubeRequest):
    video_id = extract_youtube_id(payload.url)
    if not video_id:
        raise HTTPException(status_code=400, detail="Please provide a valid public YouTube URL.")

    # Gemini can analyze public YouTube URLs directly. If a transcript was supplied,
    # use it as additional context.
    try:
        result = classify_with_gemini(
            text=payload.transcript.strip(),
            youtube_url=payload.url,
        )
        result["engine"] = "Gemini 2.5 Flash-Lite"
        return result
    except Exception as exc:
        if payload.transcript.strip():
            fallback = classify_with_rules(payload.transcript)
            fallback["engine"] = "Local safety rule fallback"
            fallback["ai_error"] = str(exc)[:300]
            return fallback

        raise HTTPException(
            status_code=503,
            detail=(
                "The AI service could not analyze this YouTube video. "
                "Try again or paste the video's transcript/description."
            ),
        )


@app.get("/")
def serve_frontend():
    return FileResponse(BASE_DIR / "index.html")


@app.get("/{full_path:path}")
def spa_fallback(full_path: str):
    # Keep the simple static app usable when a browser requests a non-file route.
    requested = BASE_DIR / full_path
    if requested.is_file():
        return FileResponse(requested)
    return FileResponse(BASE_DIR / "index.html")

from pathlib import Path
import os

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

DEFAULT_DB_PATH = (BASE_DIR / "karsha.db").as_posix()
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{DEFAULT_DB_PATH}")

_raw_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)
CORS_ORIGINS = [origin.strip() for origin in _raw_origins.split(",") if origin.strip()]

_upload_dir_raw = os.getenv("UPLOAD_DIR", "")
UPLOAD_DIR = Path(_upload_dir_raw) if _upload_dir_raw else BASE_DIR / "uploads"

MAX_IMAGE_BYTES = int(os.getenv("MAX_IMAGE_BYTES", str(5 * 1024 * 1024)))

DEFAULT_LOCATION = os.getenv("DEFAULT_LOCATION", "Coimbatore, Tamil Nadu")
REQUEST_TIMEOUT_SECONDS = int(os.getenv("REQUEST_TIMEOUT_SECONDS", "20"))

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip() or "gemini-3.5-flash-lite"

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
OPENAI_BASE_URL = (
    os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").strip().rstrip("/")
    or "https://api.openai.com/v1"
)
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip() or "gpt-4o-mini"


def get_ai_status() -> dict:
    if GEMINI_API_KEY:
        return {
            "configured": True,
            "provider": "gemini",
            "model": GEMINI_MODEL,
            "vision_configured": True,
        }
    if OPENAI_API_KEY:
        return {
            "configured": True,
            "provider": "openai",
            "model": OPENAI_MODEL,
            "vision_configured": True,
        }
    return {
        "configured": False,
        "provider": "none",
        "model": None,
        "vision_configured": False,
    }

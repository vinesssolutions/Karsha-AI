import base64
import binascii
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from uuid import uuid4

from fastapi import HTTPException, status

from .config import MAX_IMAGE_BYTES, UPLOAD_DIR

WELCOME_MESSAGES = {
    "en": (
        "Vanakkam! I’m KARSHA Assistant. Share your location for real-time weather-aware "
        "farming guidance on crops, soil health, irrigation, or crop protection."
    ),
    "ta": (
        "வணக்கம்! நான் KARSHA உதவியாளர். உங்கள் இருப்பிட வானிலைக்கு ஏற்ப பயிர், "
        "மண் ஆரோக்கியம், நீர்ப்பாசனம் மற்றும் பண்ணை ஆலோசனைகளைக் கேளுங்கள்."
    ),
    "hi": (
        "नमस्ते! मैं KARSHA सहायक हूँ। अपने स्थान के ताज़ा मौसम के आधार पर फसल, "
        "मिट्टी स्वास्थ्य और सिंचाई से जुड़े प्रश्न पूछें।"
    ),
}


def generate_assistant_reply(
    text: str,
    lang: str,
    weather: dict[str, Any] | None = None,
) -> str:
    q = text.lower()
    weather_hint = ""
    if weather:
        weather_hint = (
            f" (Live in {weather['location']}: {weather['temp_c']}°C, {weather['condition']}, "
            f"rain chance {weather['rain_chance_pct']}%.)"
        )

    if any(k in q for k in ("soil", "ph", "compost", "neem", "manure", "மண்", "मिट्टी")):
        if lang == "ta":
            return (
                "மண் ஆரோக்கியத்தை மேம்படுத்த இயற்கை உரம் (compost), பசுந்தாள் உரம், "
                "மற்றும் மூடாக்கு பயன்படுத்தலாம். pH 6.0–7.0 வரம்பில் உள்ளதா என்பதை "
                "ஆய்வக மண் பரிசோதனை மூலம் உறுதிசெய்யவும்." + weather_hint
            )
        if lang == "hi":
            return (
                "मिट्टी की सेहत सुधारने के लिए जैविक खाद, हरी खाद और मल्चिंग का उपयोग करें। "
                "उर्वरक तय करने से पहले प्रयोगशाला से मिट्टी का pH और NPK परीक्षण करवाएँ।" + weather_hint
            )
        extra = ""
        if weather and weather["rain_chance_pct"] >= 60:
            extra = " High rain chance today — hold off on broadcasting soluble fertilizers to avoid runoff."
        return (
            "To build healthier soil, add decomposed organic matter or compost, rotate crops "
            "with legumes, and keep soil covered with mulch. Most field crops perform best "
            "around pH 6.0–7.0." + extra + weather_hint
        )

    if any(k in q for k in ("rice", "paddy", "dhan", "நெல்", "धान")):
        if lang == "ta":
            return (
                "நெல் நடவுக்கு முன் நீர்வளம், பருவத்திற்கேற்ற விதை வகை (எ.கா. ADT வகைகள்), "
                "மற்றும் நிலத்தயாரிப்பைச் சரிபார்க்கவும்." + weather_hint
            )
        if lang == "hi":
            return (
                "धान की रोपाई से पहले पानी की उपलब्धता, उपयुक्त बीज किस्म और मौसम की स्थिति "
                "की जांच करें।" + weather_hint
            )
        return (
            "Before planting rice (paddy), verify dependable water availability, pick a locally "
            "recommended variety for your season, level the field well, and consider alternating "
            "wetting and drying to conserve water." + weather_hint
        )

    if any(k in q for k in ("irrigat", "water", "drip", "dry", "நீர்", "सिंचाई")):
        extra = ""
        if weather:
            if weather["rain_chance_pct"] >= 60:
                extra = " Since rain probability is high today, consider pausing scheduled irrigation."
            elif weather["temp_c"] >= 33:
                extra = " Warm conditions today increase evaporation — irrigate early morning or evening."
        return (
            "For efficient irrigation, water early in the morning or evening, group crops by "
            "water demand, use mulch to retain moisture, and consider drip lines."
            + extra
            + weather_hint
        )

    if any(k in q for k in ("weather", "rain", "monsoon", "forecast", "temp", "வானிலை", "मौसम")):
        if weather:
            return (
                f"Right now in {weather['location']}: {weather['temp_c']}°C (feels like "
                f"{weather['feels_like_c']}°C), {weather['condition']}, humidity "
                f"{weather['humidity_pct']}%, wind {weather['wind_kmh']} km/h, rain chance "
                f"{weather['rain_chance_pct']}%."
            )
        return "Open the Weather page or share your GPS location to load live Open-Meteo conditions."

    if any(k in q for k in ("disease", "pest", "leaf", "spot", "blight", "நோய்", "रोग")):
        return (
            "Check the underside of leaves, stems, and recent moisture levels. Upload a clear "
            "daylight photo in Crop Health for visual review (add GEMINI_API_KEY or OPENAI_API_KEY "
            "in backend/.env to enable live AI image diagnosis)." + weather_hint
        )

    if any(k in q for k in ("market", "price", "seed", "buy", "sell", "சந்தை", "बाज़ार")):
        return (
            "Open the Marketplace page to browse inputs, filter by category, list new products, "
            "or submit seller enquiries saved directly to the database."
        )

    return (
        "Add GEMINI_API_KEY or OPENAI_API_KEY in backend/.env to switch me to full live AI "
        "responses. Right now I can still answer using rule-based guidance plus live Open-Meteo "
        "weather for your location." + weather_hint
    )


def analyze_soil_profile(
    ph: float,
    nitrogen: str,
    phosphorus: str,
    potassium: str,
    moisture: str,
    crop: str,
    weather: dict[str, Any] | None = None,
) -> tuple[str, str, list[str]]:
    recommendations: list[str] = []
    needs_attention = False

    if ph < 5.5:
        needs_attention = True
        recommendations.append(
            f"Soil pH ({ph:.1f}) is acidic — discuss agricultural lime options with a lab before planting."
        )
    elif ph > 7.8:
        needs_attention = True
        recommendations.append(
            f"Soil pH ({ph:.1f}) is alkaline — organic matter and sulfur/gypsum guidance may help balance it."
        )
    else:
        recommendations.append(
            f"Soil pH ({ph:.1f}) sits in a broadly workable range for many field crops."
        )

    for label, level in (
        ("Nitrogen", nitrogen),
        ("Phosphorus", phosphorus),
        ("Potassium", potassium),
    ):
        if level == "Low":
            needs_attention = True
            recommendations.append(
                f"{label} is marked Low — verify dose rates with your local soil health card before supplementing."
            )
        elif level == "High":
            recommendations.append(
                f"{label} is already High — avoid over-application to protect soil balance and input costs."
            )

    if moisture == "Low":
        needs_attention = True
        recommendations.append(
            "Low moisture recorded — consider mulching and scheduling irrigation around root-zone needs."
        )
    elif moisture == "High":
        recommendations.append(
            "High moisture recorded — check drainage to prevent waterlogging and root stress."
        )

    if weather:
        if weather["rain_chance_pct"] >= 60:
            recommendations.append(
                f"Live weather ({weather['location']}): {weather['rain_chance_pct']}% rain chance today — delay top-dressing fertilizer to reduce nutrient runoff."
            )
        elif weather["temp_c"] >= 33 and moisture == "Low":
            recommendations.append(
                f"Live weather ({weather['location']}): {weather['temp_c']}°C warm conditions — irrigate early morning or evening to protect soil moisture."
            )
        else:
            recommendations.append(
                f"Live weather ({weather['location']}): {weather['temp_c']}°C, {weather['condition']}, rain chance {weather['rain_chance_pct']}%."
            )

    crop_text = f" for {crop.strip()}" if crop.strip() else ""
    status_label = "Needs attention" if needs_attention else "Balanced"
    summary = (
        f"Recorded profile{crop_text} is marked '{status_label}' using reference rules"
        + (" and live local weather." if weather else ".")
    )
    return status_label, summary, recommendations


def recommend_crops(
    location: str,
    soil_type: str,
    season: str,
    water: str,
    weather: dict[str, Any] | None = None,
) -> list[dict]:
    soil_l = soil_type.lower()
    season_l = season.lower()
    water_l = water.lower()
    weather_note = ""
    if weather:
        weather_note = (
            f" Live conditions: {weather['temp_c']}°C, {weather['condition']}, "
            f"rain chance {weather['rain_chance_pct']}%."
        )

    candidates: list[dict] = []

    if water_l == "good" or ("monsoon" in season_l and "clay" in soil_l) or (
        weather and weather["rain_chance_pct"] >= 60
    ):
        candidates.append(
            {
                "name": "Rice (Paddy)",
                "emoji": "🌾",
                "suitability": "Strong fit",
                "note": f"Good match for {water.lower()} water availability in {location}.{weather_note}",
            }
        )
    else:
        candidates.append(
            {
                "name": "Millets (Ragi / Bajra)",
                "emoji": "🌿",
                "suitability": "Strong fit",
                "note": f"Resilient option for {water.lower()} water conditions on {soil_type.lower()} soils.{weather_note}",
            }
        )

    if "black" in soil_l or "red" in soil_l:
        candidates.append(
            {
                "name": "Cotton / Groundnut",
                "emoji": "🥜",
                "suitability": "Good fit",
                "note": f"Commonly evaluated for {soil_type.lower()} regions; verify pest pressure locally.",
            }
        )
    else:
        candidates.append(
            {
                "name": "Pulses (Green Gram / Black Gram)",
                "emoji": "🫘",
                "suitability": "Good fit",
                "note": "Helps diversify rotations and supports nitrogen balance in the soil.",
            }
        )

    if "summer" in season_l or (weather and weather["temp_c"] >= 33):
        candidates.append(
            {
                "name": "Sesame / Cowpea",
                "emoji": "🌻",
                "suitability": "Consider",
                "note": "Often suited to warmer windows when irrigation is managed carefully.",
            }
        )
    elif "winter" in season_l or (weather and weather["temp_c"] <= 22):
        candidates.append(
            {
                "name": "Maize / Cool-season Vegetables",
                "emoji": "🌽",
                "suitability": "Consider",
                "note": "Review local market demand and night-time temperatures before sowing.",
            }
        )
    else:
        candidates.append(
            {
                "name": "Pulses / Intercropping",
                "emoji": "🫘",
                "suitability": "Consider",
                "note": "Check recommended sowing windows and spacing with local extension advisories.",
            }
        )

    seen: set[str] = set()
    unique: list[dict] = []
    for item in candidates:
        if item["name"] not in seen:
            seen.add(item["name"])
            unique.append(item)
    return unique


def build_weather_fallback(location: str) -> dict:
    clean_location = location.strip() or "Coimbatore, Tamil Nadu"
    offset = sum(ord(ch) for ch in clean_location.lower()) % 5 - 2
    base_temp = 29 + offset
    return {
        "location": clean_location,
        "latitude": None,
        "longitude": None,
        "timezone": None,
        "temp_c": base_temp,
        "feels_like_c": base_temp + 2,
        "condition": "Partly cloudy" if offset <= 0 else "Warm & sunny",
        "weather_code": 2 if offset <= 0 else 1,
        "day_label": datetime.now(timezone.utc).strftime("%A") + " · Offline fallback",
        "humidity_pct": max(45, min(88, 72 - offset * 3)),
        "wind_kmh": max(6, 12 + offset),
        "precipitation_mm": 0.0,
        "rain_chance_pct": max(10, min(65, 30 - offset * 5)),
        "source": "offline-fallback",
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "forecast": [
            {"day": "Today", "high": base_temp, "low": base_temp - 7, "cloudy": False},
            {"day": "Sun", "high": base_temp + 1, "low": base_temp - 6, "cloudy": False},
            {"day": "Mon", "high": base_temp - 1, "low": base_temp - 7, "cloudy": True},
            {"day": "Tue", "high": base_temp + 2, "low": base_temp - 5, "cloudy": False},
            {"day": "Wed", "high": base_temp, "low": base_temp - 7, "cloudy": False},
            {"day": "Thu", "high": base_temp - 1, "low": base_temp - 8, "cloudy": True},
            {"day": "Fri", "high": base_temp + 1, "low": base_temp - 6, "cloudy": False},
        ],
    }


_MIME_EXT = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}


def _matches_magic_bytes(data: bytes, content_type: str) -> bool:
    if content_type == "image/jpeg":
        return data.startswith(b"\xff\xd8\xff")
    if content_type == "image/png":
        return data.startswith(b"\x89PNG\r\n\x1a\n")
    if content_type == "image/webp":
        return len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    return False


def save_uploaded_image(
    original_filename: str, content_type: str, image_data: str
) -> tuple[str, int, bytes]:
    payload = image_data.strip()
    if payload.startswith("data:"):
        parts = payload.split(",", 1)
        if len(parts) != 2:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid data URL image payload.",
            )
        payload = parts[1]

    try:
        raw = base64.b64decode(payload, validate=True)
    except (binascii.Error, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image payload must be valid base64 data.",
        ) from exc

    if len(raw) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded image is empty.",
        )
    if len(raw) > MAX_IMAGE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Image exceeds the {MAX_IMAGE_BYTES // (1024 * 1024)} MB limit.",
        )
    if not _matches_magic_bytes(raw, content_type):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image bytes do not match the declared file type.",
        )

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    safe_ext = _MIME_EXT[content_type]
    stored_filename = f"{uuid4().hex}{safe_ext}"
    dest: Path = UPLOAD_DIR / stored_filename
    dest.write_bytes(raw)
    return stored_filename, len(raw), raw


def delete_uploaded_image(stored_filename: str) -> None:
    target = (UPLOAD_DIR / Path(stored_filename).name).resolve()
    try:
        if target.is_file() and UPLOAD_DIR.resolve() in target.parents:
            target.unlink()
    except OSError:
        pass

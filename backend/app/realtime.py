import base64
from datetime import datetime, timezone
import json
import re
import time
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from .config import (
    DEFAULT_LOCATION,
    GEMINI_API_KEY,
    GEMINI_MODEL,
    OPENAI_API_KEY,
    OPENAI_BASE_URL,
    OPENAI_MODEL,
    REQUEST_TIMEOUT_SECONDS,
    get_ai_status,
)

USER_AGENT = "KARSHA-AI/1.0 (Smart Agriculture Platform)"
WEATHER_CACHE_TTL_SECONDS = 180
_weather_cache: dict[str, tuple[float, dict[str, Any]]] = {}

WMO_CODES: dict[int, tuple[str, bool]] = {
    0: ("Clear sky", False),
    1: ("Mainly clear", False),
    2: ("Partly cloudy", True),
    3: ("Overcast", True),
    45: ("Fog", True),
    48: ("Rime fog", True),
    51: ("Light drizzle", True),
    53: ("Moderate drizzle", True),
    55: ("Dense drizzle", True),
    56: ("Light freezing drizzle", True),
    57: ("Dense freezing drizzle", True),
    61: ("Light rain", True),
    63: ("Moderate rain", True),
    65: ("Heavy rain", True),
    66: ("Light freezing rain", True),
    67: ("Heavy freezing rain", True),
    71: ("Light snow", True),
    73: ("Moderate snow", True),
    75: ("Heavy snow", True),
    77: ("Snow grains", True),
    80: ("Light rain showers", True),
    81: ("Moderate rain showers", True),
    82: ("Violent rain showers", True),
    85: ("Light snow showers", True),
    86: ("Heavy snow showers", True),
    95: ("Thunderstorm", True),
    96: ("Thunderstorm with hail", True),
    99: ("Severe thunderstorm with hail", True),
}

LANG_NAMES = {
    "en": "English",
    "ta": "Tamil (தமிழ்)",
    "hi": "Hindi (हिन्दी)",
}


class ExternalServiceError(RuntimeError):
    """Raised when a live external API call fails."""


def _http_get_json(url: str, timeout: int | None = None, retries: int = 1) -> Any:
    req = Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
    last_exc: Exception | None = None
    for attempt in range(retries + 1):
        try:
            with urlopen(req, timeout=timeout or REQUEST_TIMEOUT_SECONDS) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except HTTPError as exc:
            last_exc = exc
            if exc.code in (502, 503, 504) and attempt < retries:
                time.sleep(0.5 * (attempt + 1))
                continue
            break
        except (URLError, TimeoutError, json.JSONDecodeError, OSError) as exc:
            last_exc = exc
            if attempt < retries:
                time.sleep(0.5 * (attempt + 1))
                continue
            break
    raise ExternalServiceError(f"GET request failed for {url.split('?')[0]}: {last_exc}") from last_exc


def _http_post_json(
    url: str,
    payload: dict[str, Any],
    headers: dict[str, str] | None = None,
    timeout: int | None = None,
) -> Any:
    body = json.dumps(payload).encode("utf-8")
    merged_headers = {
        "User-Agent": USER_AGENT,
        "Content-Type": "application/json",
        "Accept": "application/json",
    }
    if headers:
        merged_headers.update(headers)
    req = Request(url, data=body, headers=merged_headers, method="POST")
    try:
        with urlopen(req, timeout=timeout or REQUEST_TIMEOUT_SECONDS) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except HTTPError as exc:
        detail = ""
        try:
            detail = exc.read().decode("utf-8", errors="ignore")[:300]
        except OSError:
            pass
        raise ExternalServiceError(f"HTTP {exc.code} from AI service: {detail or exc.reason}") from exc
    except (URLError, TimeoutError, json.JSONDecodeError, OSError) as exc:
        raise ExternalServiceError(f"POST request failed: {exc}") from exc


def geocode_location(location: str) -> dict[str, Any]:
    """Resolve a place name to latitude/longitude using Open-Meteo Geocoding."""
    query = location.strip() or DEFAULT_LOCATION
    # Try progressively simpler queries (e.g. "Coimbatore, Tamil Nadu" -> "Coimbatore")
    attempts = [query]
    if "," in query:
        attempts.append(query.split(",", 1)[0].strip())

    for attempt in attempts:
        if not attempt:
            continue
        params = urlencode({"name": attempt, "count": 1, "language": "en", "format": "json"})
        data = _http_get_json(f"https://geocoding-api.open-meteo.com/v1/search?{params}")
        results = data.get("results") or []
        if results:
            hit = results[0]
            parts = [hit.get("name"), hit.get("admin1"), hit.get("country")]
            display = ", ".join(p for p in parts if p)
            return {
                "name": display or attempt,
                "latitude": float(hit["latitude"]),
                "longitude": float(hit["longitude"]),
                "timezone": hit.get("timezone") or "auto",
            }

    raise ExternalServiceError(f"Could not find coordinates for '{query}'.")


def reverse_geocode(latitude: float, longitude: float) -> str:
    """Resolve coordinates to a readable place name via OpenStreetMap Nominatim."""
    params = urlencode(
        {
            "lat": f"{latitude:.6f}",
            "lon": f"{longitude:.6f}",
            "format": "jsonv2",
            "zoom": 10,
        }
    )
    try:
        data = _http_get_json(
            f"https://nominatim.openstreetmap.org/reverse?{params}",
            timeout=10,
        )
        addr = data.get("address") or {}
        city = (
            addr.get("city")
            or addr.get("town")
            or addr.get("village")
            or addr.get("municipality")
            or addr.get("county")
            or addr.get("state_district")
        )
        state = addr.get("state")
        country = addr.get("country")
        parts = [p for p in (city, state, country if not state else None) if p]
        if parts:
            return ", ".join(parts)
        if data.get("name"):
            return str(data["name"])
    except ExternalServiceError:
        pass
    return f"{latitude:.3f}, {longitude:.3f}"


def fetch_live_weather(
    location: str | None = None,
    latitude: float | None = None,
    longitude: float | None = None,
) -> dict[str, Any]:
    """Fetch real-time weather and 7-day forecast from Open-Meteo (free, no API key)."""
    if latitude is not None and longitude is not None:
        cache_key = f"gps:{round(float(latitude), 2)}:{round(float(longitude), 2)}"
    else:
        cache_key = f"loc:{(location or DEFAULT_LOCATION).strip().lower()}"

    cached = _weather_cache.get(cache_key)
    if cached and (time.monotonic() - cached[0]) < WEATHER_CACHE_TTL_SECONDS:
        return cached[1]

    if latitude is not None and longitude is not None:
        resolved_name = (location or "").strip() or reverse_geocode(latitude, longitude)
        lat, lon = float(latitude), float(longitude)
    else:
        geo = geocode_location(location or DEFAULT_LOCATION)
        resolved_name = geo["name"]
        lat, lon = geo["latitude"], geo["longitude"]

    params = urlencode(
        {
            "latitude": f"{lat:.6f}",
            "longitude": f"{lon:.6f}",
            "current": ",".join(
                [
                    "temperature_2m",
                    "relative_humidity_2m",
                    "apparent_temperature",
                    "precipitation",
                    "weather_code",
                    "wind_speed_10m",
                ]
            ),
            "daily": ",".join(
                [
                    "weather_code",
                    "temperature_2m_max",
                    "temperature_2m_min",
                    "precipitation_probability_max",
                ]
            ),
            "timezone": "auto",
            "forecast_days": 7,
        }
    )
    raw = _http_get_json(f"https://api.open-meteo.com/v1/forecast?{params}")

    current = raw.get("current") or {}
    daily = raw.get("daily") or {}
    times = daily.get("time") or []
    max_temps = daily.get("temperature_2m_max") or []
    min_temps = daily.get("temperature_2m_min") or []
    rain_probs = daily.get("precipitation_probability_max") or []
    daily_codes = daily.get("weather_code") or []

    w_code = int(current.get("weather_code", 0) or 0)
    condition, _ = WMO_CODES.get(w_code, ("Clear sky", False))

    forecast: list[dict[str, Any]] = []
    for idx, day_iso in enumerate(times[:7]):
        if idx == 0:
            day_label = "Today"
        else:
            try:
                day_label = datetime.fromisoformat(day_iso).strftime("%a")
            except ValueError:
                day_label = day_iso
        d_code = int(daily_codes[idx]) if idx < len(daily_codes) and daily_codes[idx] is not None else 0
        d_cond, d_cloudy = WMO_CODES.get(d_code, ("Clear", False))
        forecast.append(
            {
                "day": day_label,
                "date": day_iso,
                "high": round(float(max_temps[idx])) if idx < len(max_temps) and max_temps[idx] is not None else 0,
                "low": round(float(min_temps[idx])) if idx < len(min_temps) and min_temps[idx] is not None else 0,
                "cloudy": d_cloudy,
                "condition": d_cond,
                "rain_chance_pct": int(rain_probs[idx]) if idx < len(rain_probs) and rain_probs[idx] is not None else 0,
            }
        )

    today_rain_prob = int(rain_probs[0]) if rain_probs and rain_probs[0] is not None else 0
    current_time = current.get("time") or datetime.now(timezone.utc).isoformat()
    try:
        day_name = datetime.fromisoformat(current_time).strftime("%A, %b %d")
    except ValueError:
        day_name = datetime.now(timezone.utc).strftime("%A, %b %d")

    result = {
        "location": resolved_name,
        "latitude": round(lat, 4),
        "longitude": round(lon, 4),
        "timezone": raw.get("timezone") or "UTC",
        "temp_c": round(float(current.get("temperature_2m", 0) or 0)),
        "feels_like_c": round(float(current.get("apparent_temperature", 0) or 0)),
        "condition": condition,
        "weather_code": w_code,
        "day_label": f"{day_name} · Live Open-Meteo",
        "humidity_pct": round(float(current.get("relative_humidity_2m", 0) or 0)),
        "wind_kmh": round(float(current.get("wind_speed_10m", 0) or 0)),
        "precipitation_mm": round(float(current.get("precipitation", 0) or 0), 1),
        "rain_chance_pct": today_rain_prob,
        "source": "open-meteo-live",
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "forecast": forecast,
    }
    now_mono = time.monotonic()
    _weather_cache[cache_key] = (now_mono, result)
    _weather_cache[f"gps:{round(lat, 2)}:{round(lon, 2)}"] = (now_mono, result)
    return result


def _extract_json_object(text: str) -> dict[str, Any] | None:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        parsed = json.loads(cleaned)
        return parsed if isinstance(parsed, dict) else None
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", cleaned, re.DOTALL)
        if not match:
            return None
        try:
            parsed = json.loads(match.group(0))
            return parsed if isinstance(parsed, dict) else None
        except json.JSONDecodeError:
            return None


def _call_gemini(
    system_prompt: str,
    user_prompt: str,
    history: list[dict[str, str]] | None = None,
    image_bytes: bytes | None = None,
    image_mime: str | None = None,
) -> str:
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{GEMINI_MODEL}:generateContent?key={GEMINI_API_KEY}"
    )
    contents: list[dict[str, Any]] = []
    if history:
        for msg in history[-10:]:
            role = "user" if msg["sender"] == "user" else "model"
            contents.append({"role": role, "parts": [{"text": msg["text"]}]})

    user_parts: list[dict[str, Any]] = [{"text": user_prompt}]
    if image_bytes and image_mime:
        user_parts.append(
            {
                "inline_data": {
                    "mime_type": image_mime,
                    "data": base64.b64encode(image_bytes).decode("ascii"),
                }
            }
        )
    contents.append({"role": "user", "parts": user_parts})

    payload: dict[str, Any] = {
        "system_instruction": {"parts": [{"text": system_prompt}]},
        "contents": contents,
        "generationConfig": {"temperature": 0.4},
    }
    data = _http_post_json(url, payload, timeout=35)
    candidates = data.get("candidates") or []
    if not candidates:
        raise ExternalServiceError("Gemini returned no candidates.")
    parts = ((candidates[0].get("content") or {}).get("parts")) or []
    text = "".join(p.get("text", "") for p in parts).strip()
    if not text:
        raise ExternalServiceError("Gemini returned an empty response.")
    return text


def _call_openai_compat(
    system_prompt: str,
    user_prompt: str,
    history: list[dict[str, str]] | None = None,
    image_bytes: bytes | None = None,
    image_mime: str | None = None,
) -> str:
    url = f"{OPENAI_BASE_URL}/chat/completions"
    messages: list[dict[str, Any]] = [{"role": "system", "content": system_prompt}]
    if history:
        for msg in history[-10:]:
            role = "user" if msg["sender"] == "user" else "assistant"
            messages.append({"role": role, "content": msg["text"]})

    if image_bytes and image_mime:
        b64 = base64.b64encode(image_bytes).decode("ascii")
        messages.append(
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": user_prompt},
                    {"type": "image_url", "image_url": {"url": f"data:{image_mime};base64,{b64}"}},
                ],
            }
        )
    else:
        messages.append({"role": "user", "content": user_prompt})

    payload = {
        "model": OPENAI_MODEL,
        "messages": messages,
        "temperature": 0.4,
    }
    data = _http_post_json(
        url,
        payload,
        headers={"Authorization": f"Bearer {OPENAI_API_KEY}"},
        timeout=35,
    )
    choices = data.get("choices") or []
    if not choices:
        raise ExternalServiceError("OpenAI-compatible endpoint returned no choices.")
    content = ((choices[0].get("message") or {}).get("content") or "").strip()
    if not content:
        raise ExternalServiceError("OpenAI-compatible endpoint returned empty content.")
    return content


def generate_live_ai_reply(
    text: str,
    lang: str,
    history: list[dict[str, str]] | None = None,
    weather: dict[str, Any] | None = None,
    soil: dict[str, Any] | None = None,
) -> tuple[str, str]:
    """Return (reply_text, provider_name). Raises ExternalServiceError if live AI fails."""
    ai = get_ai_status()
    if not ai["configured"]:
        raise ExternalServiceError("No live AI API key configured.")

    lang_label = LANG_NAMES.get(lang, "English")
    context_lines = [
        "You are KARSHA AI, a practical, concise, safety-conscious smart agriculture assistant.",
        f"Reply naturally in {lang_label}.",
        "Give clear, actionable guidance suitable for farmers. Recommend verifying critical chemical/pesticide dosages with local agricultural extension officers.",
    ]
    if weather:
        context_lines.append(
            f"Real-time location weather ({weather['location']}): "
            f"{weather['temp_c']}°C, {weather['condition']}, "
            f"humidity {weather['humidity_pct']}%, wind {weather['wind_kmh']} km/h, "
            f"rain chance {weather['rain_chance_pct']}% (source: {weather['source']})."
        )
    if soil:
        context_lines.append(
            f"Latest saved soil profile: pH {soil.get('ph')}, N={soil.get('nitrogen')}, "
            f"P={soil.get('phosphorus')}, K={soil.get('potassium')}, "
            f"moisture={soil.get('moisture')}, crop={soil.get('crop') or 'unspecified'}."
        )

    system_prompt = "\n".join(context_lines)
    if ai["provider"] == "gemini":
        return _call_gemini(system_prompt, text, history=history), f"gemini:{GEMINI_MODEL}"
    return _call_openai_compat(system_prompt, text, history=history), f"openai:{OPENAI_MODEL}"


def analyze_crop_image_live(
    image_bytes: bytes,
    content_type: str,
    weather: dict[str, Any] | None = None,
) -> tuple[str, str, list[str], str]:
    """Analyze a crop/leaf image using multimodal AI. Returns (status, summary, notes, provider)."""
    ai = get_ai_status()
    if not ai["configured"]:
        raise ExternalServiceError("No live AI API key configured.")

    weather_line = ""
    if weather:
        weather_line = (
            f"Location weather context: {weather['location']}, {weather['temp_c']}°C, "
            f"{weather['condition']}, humidity {weather['humidity_pct']}%, "
            f"rain chance {weather['rain_chance_pct']}%."
        )

    system_prompt = (
        "You are KARSHA AI crop health assistant. Inspect the uploaded plant/crop image carefully "
        "and return ONLY a JSON object with keys: "
        '"condition" (short title), "severity" ("Low"|"Moderate"|"High"|"Unknown"), '
        '"summary" (1-2 concise sentences), and "notes" (array of 3-5 practical next-step bullets '
        "including verifying with a local agricultural officer before chemical treatments). "
        "Be honest if the image is blurry, not a plant, or uncertain."
    )
    user_prompt = f"Analyze this crop or leaf image for visible stress, pests, or disease. {weather_line}"

    if ai["provider"] == "gemini":
        raw = _call_gemini(
            system_prompt,
            user_prompt,
            image_bytes=image_bytes,
            image_mime=content_type,
        )
        provider = f"gemini:{GEMINI_MODEL}"
    else:
        raw = _call_openai_compat(
            system_prompt,
            user_prompt,
            image_bytes=image_bytes,
            image_mime=content_type,
        )
        provider = f"openai:{OPENAI_MODEL}"

    parsed = _extract_json_object(raw)
    if parsed:
        condition = str(parsed.get("condition") or "Visual review complete").strip()
        severity = str(parsed.get("severity") or "Unknown").strip()
        summary = str(parsed.get("summary") or raw[:300]).strip()
        notes = [str(n).strip() for n in (parsed.get("notes") or []) if str(n).strip()]
        if not notes:
            notes = ["Confirm this visual review with a local agricultural extension officer."]
        status_text = f"{condition} ({severity})"
        return status_text[:80], summary, notes[:6], provider

    return "AI visual review", raw[:280], [raw], provider


def recommend_crops_live(
    location: str,
    soil_type: str,
    season: str,
    water: str,
    weather: dict[str, Any] | None = None,
    soil_record: dict[str, Any] | None = None,
) -> tuple[list[dict[str, str]], str]:
    """Generate location- and weather-aware crop recommendations via live AI."""
    ai = get_ai_status()
    if not ai["configured"]:
        raise ExternalServiceError("No live AI API key configured.")

    context_parts = [
        f"Location: {location}",
        f"Soil type: {soil_type}",
        f"Growing season: {season}",
        f"Water availability: {water}",
    ]
    if weather:
        context_parts.append(
            f"Live weather: {weather['temp_c']}°C, {weather['condition']}, "
            f"humidity {weather['humidity_pct']}%, rain probability {weather['rain_chance_pct']}%."
        )
    if soil_record:
        context_parts.append(
            f"Latest soil test: pH {soil_record.get('ph')}, N={soil_record.get('nitrogen')}, "
            f"P={soil_record.get('phosphorus')}, K={soil_record.get('potassium')}, "
            f"moisture={soil_record.get('moisture')}."
        )

    system_prompt = (
        "You are KARSHA AI agronomist assistant. Return ONLY a JSON object with key "
        '"recommendations" containing an array of 3-4 crop objects, each with keys: '
        '"name" (crop name), "emoji" (one relevant emoji), "suitability" ("Strong fit"|"Good fit"|"Consider"), '
        'and "note" (1 concise location- & weather-specific reason).'
    )
    user_prompt = "\n".join(context_parts)

    if ai["provider"] == "gemini":
        raw = _call_gemini(system_prompt, user_prompt)
        provider = f"gemini:{GEMINI_MODEL}"
    else:
        raw = _call_openai_compat(system_prompt, user_prompt)
        provider = f"openai:{OPENAI_MODEL}"

    parsed = _extract_json_object(raw)
    if parsed and isinstance(parsed.get("recommendations"), list):
        items: list[dict[str, str]] = []
        for item in parsed["recommendations"][:4]:
            if isinstance(item, dict) and item.get("name"):
                items.append(
                    {
                        "name": str(item["name"]).strip(),
                        "emoji": str(item.get("emoji") or "🌱").strip(),
                        "suitability": str(item.get("suitability") or "Consider").strip(),
                        "note": str(item.get("note") or "").strip(),
                    }
                )
        if items:
            return items, provider
    raise ExternalServiceError("Live AI did not return structured crop recommendations.")

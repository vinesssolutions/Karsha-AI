import base64
<<<<<<< HEAD
import io
import json
import math
import os
import re
import ssl
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from dotenv import load_dotenv
from PIL import Image

from .data_catalog import (
    AGRI_LOANS,
    CROPS_DB,
    DEFAULT_STATE_PROFILE,
    GLOBAL_COMMODITIES,
    GOVT_SCHEMES,
    STATE_PROFILES,
)

load_dotenv()

# Simple in-memory TTL cache to keep external free APIs snappy & respectful
_CACHE: Dict[str, Tuple[float, Any]] = {}

USER_AGENT = "KARSHA-AI-SmartAgri/2.0 (https://github.com/karsha-ai)"


def _cache_get(key: str) -> Optional[Any]:
    entry = _CACHE.get(key)
    if not entry:
        return None
    expires_at, data = entry
    if time.time() > expires_at:
        _CACHE.pop(key, None)
        return None
    return data


def _cache_set(key: str, data: Any, ttl_seconds: int = 300) -> Any:
    _CACHE[key] = (time.time() + ttl_seconds, data)
    return data


def _http_json(
    url: str,
    timeout: int = 8,
    headers: Optional[Dict[str, str]] = None,
    method: str = "GET",
    body: Optional[Dict[str, Any]] = None,
) -> Any:
    req_headers = {"User-Agent": USER_AGENT, "Accept": "application/json"}
    if headers:
        req_headers.update(headers)
    data = None
    if body is not None:
        data = json.dumps(body).encode("utf-8")
        req_headers.setdefault("Content-Type", "application/json")
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    ctx = ssl.create_default_context()
    with urllib.request.urlopen(req, timeout=timeout, context=ctx) as resp:
        return json.loads(resp.read().decode("utf-8", errors="replace"))


def detect_season(month: Optional[int] = None) -> str:
    m = month or datetime.now().month
    if m in (6, 7, 8, 9):
        return "Kharif"
    if m in (10, 11, 12, 1):
        return "Rabi"
    return "Summer"


def _weather_code_label(code: Optional[int]) -> str:
    mapping = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Foggy",
        48: "Rime fog",
        51: "Light drizzle",
        53: "Moderate drizzle",
        55: "Dense drizzle",
        61: "Light rain",
        63: "Moderate rain",
        65: "Heavy rain",
        71: "Light snow",
        80: "Light rain showers",
        81: "Moderate rain showers",
        82: "Heavy rain showers",
        95: "Thunderstorm",
        96: "Thunderstorm with hail",
        99: "Severe thunderstorm",
    }
    return mapping.get(code or 0, "Variable clouds")


def _normalize_state(raw_state: str) -> str:
    s = (raw_state or "").strip()
    if not s:
        return "Tamil Nadu"
    lower = s.lower()
    for known in STATE_PROFILES:
        if known.lower() in lower or lower in known.lower():
            return known
    return s


# ---------------- LOCATION & GEOCODING ----------------


def reverse_geocode(lat: float, lon: float) -> Dict[str, Any]:
    cache_key = f"revgeo:{round(lat, 3)}:{round(lon, 3)}"
    cached = _cache_get(cache_key)
    if cached:
        return cached

    # Primary: BigDataCloud free reverse geocoding API (no key required)
    try:
        url = (
            f"https://api.bigdatacloud.net/data/reverse-geocode-client"
            f"?latitude={lat}&longitude={lon}&localityLanguage=en"
        )
        data = _http_json(url, timeout=6)
        city = (
            data.get("city")
            or data.get("locality")
            or data.get("principalSubdivision")
            or "Your location"
        )
        state = _normalize_state(data.get("principalSubdivision") or "")
        country = data.get("countryName") or "India"
        district = city
        for info in data.get("localityInfo", {}).get("administrative", []):
            name = info.get("name", "")
            if info.get("adminLevel") in (5, 6) and name:
                district = name.replace(" district", "").replace(" District", "")
                break
        result = {
            "lat": round(lat, 5),
            "lon": round(lon, 5),
            "city": city,
            "district": district,
            "state": state,
            "country": country,
            "display_name": f"{city}, {state}" if state and state != city else f"{city}, {country}",
            "source": "Live GPS · BigDataCloud Geocoding",
        }
        return _cache_set(cache_key, result, 1800)
    except Exception:
        pass

    # Secondary: OpenStreetMap Nominatim
    try:
        url = (
            f"https://nominatim.openstreetmap.org/reverse?format=jsonv2"
            f"&lat={lat}&lon={lon}&zoom=10&addressdetails=1"
        )
        data = _http_json(url, timeout=6)
        addr = data.get("address", {})
        city = addr.get("city") or addr.get("town") or addr.get("village") or addr.get("county") or "Your location"
        district = addr.get("state_district") or addr.get("county") or city
        district = district.replace(" district", "").replace(" District", "")
        state = _normalize_state(addr.get("state") or "")
        country = addr.get("country") or "India"
        result = {
            "lat": round(lat, 5),
            "lon": round(lon, 5),
            "city": city,
            "district": district,
            "state": state,
            "country": country,
            "display_name": f"{city}, {state}" if state else f"{city}, {country}",
            "source": "Live GPS · OpenStreetMap Nominatim",
        }
        return _cache_set(cache_key, result, 1800)
    except Exception:
        return {
            "lat": round(lat, 5),
            "lon": round(lon, 5),
            "city": f"{round(lat, 2)}°N, {round(lon, 2)}°E",
            "district": "Detected area",
            "state": "Tamil Nadu",
            "country": "India",
            "display_name": f"GPS ({round(lat, 3)}, {round(lon, 3)})",
            "source": "Live GPS coordinates (geocoder offline)",
        }


def search_places(query: str) -> List[Dict[str, Any]]:
    q = (query or "").strip()
    if len(q) < 2:
        return []
    cache_key = f"place:{q.lower()}"
    cached = _cache_get(cache_key)
    if cached:
        return cached
    try:
        encoded = urllib.parse.quote(q)
        url = f"https://geocoding-api.open-meteo.com/v1/search?name={encoded}&count=6&language=en&format=json"
        data = _http_json(url, timeout=6)
        results = []
        for item in data.get("results", []):
            state = _normalize_state(item.get("admin1") or "")
            country = item.get("country") or ""
            city = item.get("name") or q
            results.append(
                {
                    "city": city,
                    "district": item.get("admin2") or city,
                    "state": state,
                    "country": country,
                    "lat": round(item["latitude"], 5),
                    "lon": round(item["longitude"], 5),
                    "display_name": ", ".join([p for p in [city, state, country] if p]),
                }
            )
        return _cache_set(cache_key, results, 1800)
    except Exception:
        return []


# ---------------- LIVE WEATHER ----------------


def get_live_weather(lat: float, lon: float) -> Dict[str, Any]:
    cache_key = f"weather:{round(lat, 2)}:{round(lon, 2)}"
    cached = _cache_get(cache_key)
    if cached:
        return cached

    try:
        url = (
            "https://api.open-meteo.com/v1/forecast"
            f"?latitude={lat}&longitude={lon}"
            "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m,cloud_cover,surface_pressure"
            "&hourly=temperature_2m,precipitation_probability,relative_humidity_2m,soil_temperature_0cm,soil_moisture_0_to_1cm,uv_index"
            "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset,uv_index_max,wind_speed_10m_max"
            "&forecast_days=7&timezone=auto"
        )
        raw = _http_json(url, timeout=8)
        cur = raw.get("current", {})
        daily = raw.get("daily", {})
        hourly = raw.get("hourly", {})

        # Find current hour index matching current.time prefix
        cur_hour_prefix = (cur.get("time") or "")[:13]
        h_times = hourly.get("time", [])
        h_idx = 0
        for i, t in enumerate(h_times):
            if t.startswith(cur_hour_prefix):
                h_idx = i
                break

        def safe_idx(arr: List[Any], i: int, default: Any = None) -> Any:
            return arr[i] if arr and i < len(arr) else default

        soil_temp_c = safe_idx(hourly.get("soil_temperature_0cm", []), h_idx)
        soil_moist_raw = safe_idx(hourly.get("soil_moisture_0_to_1cm", []), h_idx)
        uv_now = safe_idx(hourly.get("uv_index", []), h_idx)

        soil_moist_pct = round(soil_moist_raw * 100, 1) if isinstance(soil_moist_raw, (int, float)) else None

        next_12h = []
        for i in range(h_idx, min(h_idx + 12, len(h_times))):
            next_12h.append(
                {
                    "time": h_times[i][-5:],
                    "temp": round(safe_idx(hourly.get("temperature_2m", []), i, 0)),
                    "rain_prob": safe_idx(hourly.get("precipitation_probability", []), i, 0) or 0,
                    "humidity": safe_idx(hourly.get("relative_humidity_2m", []), i, 0) or 0,
                }
            )

        forecast = []
        dates = daily.get("time", [])
        for i, d_str in enumerate(dates):
            try:
                day_label = "Today" if i == 0 else datetime.strptime(d_str, "%Y-%m-%d").strftime("%a")
            except Exception:
                day_label = d_str
            wcode = safe_idx(daily.get("weather_code", []), i, 0)
            forecast.append(
                {
                    "date": d_str,
                    "day": day_label,
                    "high": round(safe_idx(daily.get("temperature_2m_max", []), i, 30)),
                    "low": round(safe_idx(daily.get("temperature_2m_min", []), i, 22)),
                    "rain_prob": safe_idx(daily.get("precipitation_probability_max", []), i, 0) or 0,
                    "rain_mm": round(safe_idx(daily.get("precipitation_sum", []), i, 0) or 0, 1),
                    "uv_max": round(safe_idx(daily.get("uv_index_max", []), i, 0) or 0, 1),
                    "wind_max": round(safe_idx(daily.get("wind_speed_10m_max", []), i, 0) or 0, 1),
                    "weather_code": wcode,
                    "condition": _weather_code_label(wcode),
                    "cloudy": (wcode or 0) >= 2,
                    "rainy": (wcode or 0) >= 51,
                    "sunrise": (safe_idx(daily.get("sunrise", []), i, "") or "")[-5:],
                    "sunset": (safe_idx(daily.get("sunset", []), i, "") or "")[-5:],
                }
            )

        temp = round(cur.get("temperature_2m", 29), 1)
        humidity = round(cur.get("relative_humidity_2m", 68))
        wind = round(cur.get("wind_speed_10m", 10), 1)
        rain_prob_today = forecast[0]["rain_prob"] if forecast else 0
        rain_mm_3d = round(sum(d["rain_mm"] for d in forecast[:3]), 1)

        # Generate real agronomic advisories from actual forecast
        advisories: List[Dict[str, str]] = []
        if rain_prob_today >= 60 or rain_mm_3d >= 15:
            advisories.append(
                {
                    "type": "Irrigation",
                    "level": "info",
                    "text": f"Rain expected ({rain_prob_today}% today, ~{rain_mm_3d} mm over 3 days). Pause irrigation & ensure drainage.",
                }
            )
        elif rain_mm_3d < 2 and temp >= 32:
            advisories.append(
                {
                    "type": "Irrigation",
                    "level": "warn",
                    "text": f"Hot & dry conditions ({temp}°C, minimal rain). Irrigate early morning (5–9 AM) and mulch root zones.",
                }
            )
        else:
            advisories.append(
                {
                    "type": "Irrigation",
                    "level": "good",
                    "text": "Good conditions for scheduled drip or light morning irrigation.",
                }
            )

        if wind >= 20 or rain_prob_today >= 55:
            advisories.append(
                {
                    "type": "Spraying",
                    "level": "warn",
                    "text": f"Avoid foliar/pesticide spraying right now (wind {wind} km/h, rain chance {rain_prob_today}%).",
                }
            )
        else:
            advisories.append(
                {
                    "type": "Spraying",
                    "level": "good",
                    "text": f"Safe window for spraying bio-inputs or nutrients (wind {wind} km/h).",
                }
            )

        if humidity >= 80 and temp >= 22:
            advisories.append(
                {
                    "type": "Disease risk",
                    "level": "warn",
                    "text": f"High humidity ({humidity}%) increases fungal blight/blast/mildew risk. Scout lower leaves daily.",
                }
            )

        if temp >= 36:
            advisories.append(
                {
                    "type": "Heat alert",
                    "level": "warn",
                    "text": f"Heat stress alert ({temp}°C). Protect young seedlings with shade net or light evening misting.",
                }
            )

        result = {
            "live": True,
            "source": "Open-Meteo Live Weather API",
            "updated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "timezone": raw.get("timezone", "auto"),
            "current": {
                "temp": temp,
                "feels_like": round(cur.get("apparent_temperature", temp), 1),
                "humidity": humidity,
                "wind_kmh": wind,
                "rain_now_mm": round(cur.get("rain", 0) or 0, 1),
                "rain_prob": rain_prob_today,
                "cloud_cover": cur.get("cloud_cover", 0),
                "pressure_hpa": round(cur.get("surface_pressure", 1013)),
                "uv_index": round(uv_now, 1) if isinstance(uv_now, (int, float)) else None,
                "soil_temp_c": round(soil_temp_c, 1) if isinstance(soil_temp_c, (int, float)) else None,
                "soil_moisture_pct": soil_moist_pct,
                "weather_code": cur.get("weather_code", 0),
                "condition": _weather_code_label(cur.get("weather_code", 0)),
            },
            "rain_mm_3d": rain_mm_3d,
            "hourly": next_12h,
            "forecast": forecast,
            "advisories": advisories,
        }
        return _cache_set(cache_key, result, 600)
    except Exception as e:
        return {
            "live": False,
            "source": f"Offline fallback (Open-Meteo unreachable: {type(e).__name__})",
            "updated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "timezone": "Asia/Kolkata",
            "current": {
                "temp": 29.0,
                "feels_like": 31.0,
                "humidity": 68,
                "wind_kmh": 11.0,
                "rain_now_mm": 0.0,
                "rain_prob": 25,
                "cloud_cover": 35,
                "pressure_hpa": 1012,
                "uv_index": 6.0,
                "soil_temp_c": 27.5,
                "soil_moisture_pct": 24.0,
                "weather_code": 2,
                "condition": "Partly cloudy (offline fallback)",
            },
            "rain_mm_3d": 2.0,
            "hourly": [],
            "forecast": [],
            "advisories": [
                {
                    "type": "Connection",
                    "level": "warn",
                    "text": "Live weather API could not be reached. Please check internet connection and retry.",
                }
            ],
        }


# ---------------- LIVE SOIL DATA (ISRIC SoilGrids + Open-Meteo) ----------------


def _classify_soil_texture(clay: float, sand: float, silt: float, state: str = "") -> str:
    if clay >= 40:
        if state in ("Maharashtra", "Gujarat", "Madhya Pradesh", "Andhra Pradesh"):
            return "Black soil"
        return "Clay"
    if sand >= 65:
        return "Sandy loam"
    if silt >= 50:
        return "Alluvial"
    if clay >= 27 and clay < 40:
        if state in ("Maharashtra", "Madhya Pradesh") and clay >= 35:
            return "Black soil"
        if sand >= 35 and sand <= 52 and state in ("Tamil Nadu", "Karnataka", "Telangana"):
            return "Red soil"
        return "Clay loam"
    if sand >= 48 and clay < 27:
        if state in ("Kerala",):
            return "Laterite"
        return "Sandy loam"
    if state in ("Punjab", "Uttar Pradesh", "West Bengal", "Bihar"):
        return "Alluvial"
    if state in ("Kerala",):
        return "Laterite"
    return "Loamy"


def _npk_level_from_val(val: float, low_th: float, high_th: float) -> str:
    if val < low_th:
        return "Low"
    if val > high_th:
        return "High"
    return "Medium"


def get_live_soil(lat: float, lon: float, state: str = "") -> Dict[str, Any]:
    norm_state = _normalize_state(state)
    cache_key = f"soil:{round(lat, 2)}:{round(lon, 2)}:{norm_state}"
    cached = _cache_get(cache_key)
    if cached:
        return cached

    profile = STATE_PROFILES.get(norm_state, DEFAULT_STATE_PROFILE)

    # Also grab live soil moisture & soil temp from Open-Meteo
    weather = get_live_weather(lat, lon)
    live_moist_pct = weather.get("current", {}).get("soil_moisture_pct")
    live_soil_temp = weather.get("current", {}).get("soil_temp_c")
    moisture_label = "Adequate"
    if isinstance(live_moist_pct, (int, float)):
        if live_moist_pct < 18:
            moisture_label = "Low"
        elif live_moist_pct > 36:
            moisture_label = "High"

    # Query ISRIC SoilGrids v2.0 REST API
    ph_val: Optional[float] = None
    clay_pct: Optional[float] = None
    sand_pct: Optional[float] = None
    silt_pct: Optional[float] = None
    soc_pct: Optional[float] = None
    nitrogen_gkg: Optional[float] = None
    cec_val: Optional[float] = None
    source = ""
    live_grid = False

    try:
        url = (
            "https://rest.isric.org/soilgrids/v2.0/properties/query"
            f"?lon={lon}&lat={lat}"
            "&property=phh2o&property=nitrogen&property=soc&property=clay&property=sand&property=silt&property=cec"
            "&depth=0-5cm&value=mean"
        )
        data = _http_json(url, timeout=9)
        layers = data.get("properties", {}).get("layers", [])
        vals: Dict[str, float] = {}
        for layer in layers:
            name = layer.get("name")
            depths = layer.get("depths", [])
            if depths:
                v = depths[0].get("values", {}).get("mean")
                if isinstance(v, (int, float)):
                    vals[name] = float(v)

        if "phh2o" in vals:
            ph_val = round(vals["phh2o"] / 10.0, 2)  # pH * 10 -> pH
        if "clay" in vals:
            clay_pct = round(vals["clay"] / 10.0, 1)  # g/kg -> %
        if "sand" in vals:
            sand_pct = round(vals["sand"] / 10.0, 1)
        if "silt" in vals:
            silt_pct = round(vals["silt"] / 10.0, 1)
        if "soc" in vals:
            soc_pct = round(vals["soc"] / 100.0, 2)  # dg/kg -> %
        if "nitrogen" in vals:
            nitrogen_gkg = round(vals["nitrogen"] / 100.0, 2)  # cg/kg -> g/kg
        if "cec" in vals:
            cec_val = round(vals["cec"] / 10.0, 1)  # mmol(c)/kg -> cmol(c)/kg

        if ph_val is not None or clay_pct is not None:
            live_grid = True
            source = "ISRIC SoilGrids v2.0 Satellite Soil DB + Open-Meteo Live Moisture"
    except Exception:
        pass

    final_ph = ph_val if ph_val is not None else profile["ph"]
    final_clay = clay_pct if clay_pct is not None else profile["clay_pct"]
    final_sand = sand_pct if sand_pct is not None else profile["sand_pct"]
    final_silt = silt_pct if silt_pct is not None else profile["silt_pct"]
    final_soc = soc_pct if soc_pct is not None else profile["organic_carbon"]

    soil_type = _classify_soil_texture(final_clay, final_sand, final_silt, norm_state)
    n_level = (
        _npk_level_from_val(nitrogen_gkg, 1.0, 2.2)
        if nitrogen_gkg is not None
        else profile["nitrogen"]
    )
    p_level = (
        "Low" if final_ph < 5.6 or final_ph > 8.1 else profile["phosphorus"]
    )
    k_level = (
        _npk_level_from_val(cec_val, 12.0, 25.0)
        if cec_val is not None
        else profile["potassium"]
    )

    if not live_grid:
        source = f"Regional Soil Survey Baseline ({norm_state}) + Live Weather Moisture"

    result = {
        "live": live_grid,
        "source": source,
        "lat": round(lat, 5),
        "lon": round(lon, 5),
        "state": norm_state,
        "soil_type": soil_type,
        "ph": final_ph,
        "nitrogen": n_level,
        "nitrogen_g_kg": nitrogen_gkg,
        "phosphorus": p_level,
        "potassium": k_level,
        "organic_carbon_pct": final_soc,
        "cec_cmol_kg": cec_val,
        "clay_pct": final_clay,
        "sand_pct": final_sand,
        "silt_pct": final_silt,
        "moisture": moisture_label,
        "live_soil_moisture_pct": live_moist_pct,
        "live_soil_temp_c": live_soil_temp,
    }
    return _cache_set(cache_key, result, 1800)


def analyze_soil_values(payload: Dict[str, Any]) -> Dict[str, Any]:
    ph = float(payload.get("ph", 6.8))
    nitrogen = payload.get("nitrogen", "Medium")
    phosphorus = payload.get("phosphorus", "Medium")
    potassium = payload.get("potassium", "Medium")
    moisture = payload.get("moisture", "Adequate")
    soil_type = payload.get("soil_type", "Loamy")
    crop = payload.get("crop", "")
    oc = payload.get("organic_carbon")

    score = 100
    issues: List[str] = []
    actions: List[str] = []

    if ph < 5.5:
        score -= 22
        issues.append(f"Strongly acidic soil (pH {ph}) — phosphorus gets locked up and aluminium toxicity may hurt roots.")
        actions.append("Apply agricultural lime (calcium carbonate) at ~400–800 kg/acre based on lab buffer test; add compost.")
    elif ph < 6.0:
        score -= 10
        issues.append(f"Slightly acidic soil (pH {ph}).")
        actions.append("Add organic compost / wood ash or light liming (150–250 kg/acre) for sensitive pulses & vegetables.")
    elif ph > 8.2:
        score -= 22
        issues.append(f"Alkaline / sodic soil (pH {ph}) — iron, zinc & phosphorus availability drops.")
        actions.append("Apply agricultural gypsum + green manure (daincha) and flush excess salts with good drainage.")
    elif ph > 7.6:
        score -= 8
        issues.append(f"Mildly alkaline soil (pH {ph}).")
        actions.append("Incorporate organic manure / neem cake and consider chelated micronutrients (Zn/Fe) if yellowing appears.")
    else:
        actions.append(f"Optimal pH ({ph})! Most cereals, pulses, oilseeds & vegetables absorb nutrients efficiently.")

    if nitrogen == "Low":
        score -= 15
        issues.append("Low Nitrogen (N) — slow vegetative growth and yellowing of older leaves.")
        actions.append("Apply split doses of urea/ammonium sulphate OR organic FYM (4–5 tonnes/ac) + neem cake + pulse crop rotation.")
    if phosphorus == "Low":
        score -= 12
        issues.append("Low Phosphorus (P) — weak root development and delayed flowering.")
        actions.append("Apply DAP/SSP or rock phosphate + PSB bio-fertilizer as basal dose near root zone.")
    if potassium == "Low":
        score -= 12
        issues.append("Low Potassium (K) — weaker disease resistance and smaller fruit/grain filling.")
        actions.append("Apply Muriate of Potash (MOP) or wood ash / banana stem compost based on crop demand.")

    if moisture == "Low":
        score -= 10
        issues.append("Low soil moisture detected.")
        actions.append("Irrigate early morning, apply straw/plastic mulching, and prefer drought-tolerant millets/pulses.")
    elif moisture == "High":
        score -= 8
        issues.append("High/saturated soil moisture — risk of root rot and denitrification.")
        actions.append("Open drainage channels and delay irrigation until top 5 cm soil dries slightly.")

    if isinstance(oc, (int, float)) and oc < 0.5:
        score -= 10
        issues.append(f"Low soil organic carbon ({oc}%). Target > 0.75% for strong soil health.")
        actions.append("Add vermicompost (1 tonne/ac) or grow sunhemp/daincha green manure before main sowing.")

    score = max(25, min(100, score))
    if score >= 82:
        rating = "Excellent"
    elif score >= 65:
        rating = "Good"
    elif score >= 48:
        rating = "Moderate — needs amendments"
    else:
        rating = "Poor — corrective action needed"

    return {
        "health_score": score,
        "rating": rating,
        "soil_type": soil_type,
        "crop": crop,
        "issues": issues,
        "recommendations": actions,
        "fertilizer_note": "Confirm exact kg/acre dosage with your local Soil Health Card or Krishi Vigyan Kendra (KVK).",
        "soil_health_card_url": "https://soilhealth.dac.gov.in/",
    }


# ---------------- CROP RECOMMENDATION ENGINE ----------------


def recommend_crops(
    state: str = "Tamil Nadu",
    soil_type: str = "Red soil",
    ph: float = 6.8,
    temp_c: float = 29.0,
    season: str = "",
    water: str = "Moderate",
    limit: int = 8,
) -> Dict[str, Any]:
    norm_state = _normalize_state(state)
    active_season = season or detect_season()
    scored = []

    water_rank = {"Limited": 1, "Rain-fed": 1, "Moderate": 2, "Good": 3, "High": 3}
    avail_water = water_rank.get(water, 2)

    for crop in CROPS_DB:
        score = 40
        reasons: List[str] = []

        # Soil type match (max +22)
        if soil_type in crop["soil_types"]:
            score += 22
            reasons.append(f"Thrives in {soil_type}")
        elif any(s.lower() in soil_type.lower() or soil_type.lower() in s.lower() for s in crop["soil_types"]):
            score += 14
            reasons.append(f"Compatible with {soil_type}")

        # pH fit (max +16)
        if crop["ph_min"] <= ph <= crop["ph_max"]:
            score += 16
            reasons.append(f"Ideal pH {ph} (range {crop['ph_min']}–{crop['ph_max']})")
        else:
            dist = min(abs(ph - crop["ph_min"]), abs(ph - crop["ph_max"]))
            if dist <= 0.6:
                score += 8
            else:
                score -= 10

        # Temperature fit (max +12)
        if crop["temp_min"] <= temp_c <= crop["temp_max"]:
            score += 12
            reasons.append(f"Matches current {round(temp_c)}°C climate")
        else:
            dist = min(abs(temp_c - crop["temp_min"]), abs(temp_c - crop["temp_max"]))
            if dist <= 4:
                score += 5
            else:
                score -= 12

        # Water alignment (max +12)
        need_rank = water_rank.get(crop["water_need"], 2)
        if avail_water >= need_rank:
            score += 12 if avail_water == need_rank else 8
            reasons.append(f"Water need: {crop['water_need']}")
        else:
            score -= 18

        # Season fit (max +10)
        if active_season in crop["seasons"] or "Year-round" in crop["seasons"]:
            score += 10
            reasons.append(f"Suited for {active_season} season")
        else:
            score -= 8

        # State / regional affinity (max +8)
        if norm_state in crop["states"]:
            score += 8
            reasons.append(f"Proven crop in {norm_state}")

        score = max(18, min(98, score))

        # Estimate gross revenue & net profit using realistic mid-point yield
        nums = [int(x) for x in re.findall(r"\d+", crop["yield_per_acre"].replace(",", ""))]
        est_profit_str = "Varies with mandi rate"
        if crop["id"] == "coconut":
            rev = 7500 * 14
            profit = rev - crop["cost_per_acre_inr"]
            est_profit_str = f"₹{profit:,}/acre/year (est.)"
        elif nums and crop["msp_inr_per_qtl"]:
            mid_y = sum(nums[:2]) / min(2, len(nums))
            rev = int(mid_y * crop["msp_inr_per_qtl"])
            profit = rev - crop["cost_per_acre_inr"]
            if profit > 0:
                est_profit_str = f"₹{profit:,}/acre (est. net)"
            else:
                est_profit_str = f"₹{max(0, rev):,}/acre gross (est.)"

        scored.append(
            {
                **crop,
                "match_score": score,
                "reasons": reasons[:4],
                "profit_est": est_profit_str,
            }
        )

    scored.sort(key=lambda c: c["match_score"], reverse=True)
    return {
        "state": norm_state,
        "soil_type": soil_type,
        "ph": ph,
        "temp_c": round(temp_c, 1),
        "season": active_season,
        "water": water,
        "recommendations": scored[:limit],
    }


# ---------------- LIVE LOCAL & GLOBAL MARKET PRICES ----------------


def get_usd_inr_rate() -> Tuple[float, str]:
    cached = _cache_get("fx:usdinr")
    if cached:
        return cached
    try:
        data = _http_json("https://open.er-api.com/v6/latest/USD", timeout=6)
        rate = float(data["rates"]["INR"])
        return _cache_set("fx:usdinr", (round(rate, 2), "open.er-api.com Live FX"), 3600)
    except Exception:
        pass
    try:
        data = _http_json("https://api.frankfurter.app/latest?from=USD&to=INR", timeout=6)
        rate = float(data["rates"]["INR"])
        return _cache_set("fx:usdinr", (round(rate, 2), "Frankfurter Live FX"), 3600)
    except Exception:
        return (84.50, "Reference FX (offline fallback)")


def _fetch_yahoo_commodity_usd_mt(symbol: str, unit: str) -> Optional[Tuple[float, float]]:
    """Fetch latest futures price from Yahoo Finance public chart API and convert to USD/MT."""
    cache_key = f"yf:{symbol}"
    cached = _cache_get(cache_key)
    if cached:
        return cached
    try:
        encoded = urllib.parse.quote(symbol)
        url = f"https://query1.finance.yahoo.com/v8/finance/chart/{encoded}?interval=1d&range=5d"
        data = _http_json(url, timeout=6)
        meta = data["chart"]["result"][0]["meta"]
        price = float(meta["regularMarketPrice"])
        prev = float(meta.get("chartPreviousClose") or meta.get("previousClose") or price)
        change_pct = round(((price - prev) / prev) * 100, 2) if prev else 0.0

        # Convert exchange quote units to USD per metric ton (1000 kg)
        if unit == "cwt":  # USD per 45.3592 kg
            usd_mt = price * (1000.0 / 45.359237)
        elif unit == "bushel_wheat":  # US cents per 27.2155 kg
            usd_mt = (price / 100.0) * (1000.0 / 27.2155422)
        elif unit == "bushel_corn":  # US cents per 25.4012 kg
            usd_mt = (price / 100.0) * (1000.0 / 25.4011727)
        elif unit == "cents_lb":  # US cents per lb (0.453592 kg)
            usd_mt = (price / 100.0) * 2204.62262
        else:  # already USD/MT
            usd_mt = price

        result = (round(usd_mt, 2), change_pct)
        return _cache_set(cache_key, result, 900)
    except Exception:
        return None


def _fetch_agmarknet_live(state: str, district: str = "") -> List[Dict[str, Any]]:
    api_key = os.getenv("DATA_GOV_API_KEY", "").strip()
    if not api_key:
        return []
    cache_key = f"agmark:{state}:{district}"
    cached = _cache_get(cache_key)
    if cached:
        return cached
    try:
        params = {
            "api-key": api_key,
            "format": "json",
            "limit": "40",
            "filters[state]": state,
        }
        if district:
            params["filters[district]"] = district
        url = "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?" + urllib.parse.urlencode(params)
        data = _http_json(url, timeout=8)
        records = []
        for r in data.get("records", []):
            modal = float(r.get("modal_price", 0) or 0)
            records.append(
                {
                    "commodity": r.get("commodity", ""),
                    "variety": r.get("variety", ""),
                    "market": r.get("market", ""),
                    "district": r.get("district", ""),
                    "state": r.get("state", state),
                    "min_inr_qtl": float(r.get("min_price", 0) or 0),
                    "max_inr_qtl": float(r.get("max_price", 0) or 0),
                    "modal_inr_qtl": modal,
                    "modal_inr_kg": round(modal / 100.0, 2),
                    "arrival_date": r.get("arrival_date", ""),
                    "source": "Agmarknet Live API (data.gov.in)",
                }
            )
        return _cache_set(cache_key, records, 900)
    except Exception:
        return []


def get_market_prices(state: str = "Tamil Nadu", district: str = "", query: str = "") -> Dict[str, Any]:
    norm_state = _normalize_state(state)
    profile = STATE_PROFILES.get(norm_state, DEFAULT_STATE_PROFILE)
    usd_inr, fx_source = get_usd_inr_rate()

    # Check live Agmarknet if key provided
    live_mandi_rows = _fetch_agmarknet_live(norm_state, district)

    commodities = []
    q_low = (query or "").strip().lower()
    live_global_count = 0

    for item in GLOBAL_COMMODITIES:
        if q_low and q_low not in item["name"].lower() and q_low not in item["key"].lower():
            continue

        usd_mt = item["fallback_usd_mt"]
        change_pct = 0.0
        global_source = "World Bank / Global Reference Benchmark"

        if item.get("symbol"):
            yf = _fetch_yahoo_commodity_usd_mt(item["symbol"], item["yahoo_unit"])
            if yf:
                usd_mt, change_pct = yf
                global_source = f"Live Global Futures ({item['symbol']})"
                live_global_count += 1

        global_inr_qtl = round((usd_mt * usd_inr) / 10.0)  # 1 MT = 10 quintals
        global_inr_kg = round(global_inr_qtl / 100.0, 2)

        # Match live Agmarknet record if present, else calibrated regional baseline
        matched_live = None
        for lr in live_mandi_rows:
            if item["key"] in lr["commodity"].lower() or lr["commodity"].lower() in item["name"].lower():
                matched_live = lr
                break

        if matched_live:
            local_inr_qtl = round(matched_live["modal_inr_qtl"])
            local_min = round(matched_live["min_inr_qtl"])
            local_max = round(matched_live["max_inr_qtl"])
            local_source = f"Live Mandi · {matched_live['market']}, {matched_live['district']}"
            local_is_live = True
        else:
            factor = profile["mandi_factor"]
            local_inr_qtl = round(item["local_base_inr_qtl"] * factor)
            local_min = round(local_inr_qtl * 0.92)
            local_max = round(local_inr_qtl * 1.09)
            local_source = f"Regional Reference · {district or norm_state}"
            local_is_live = False

        local_inr_kg = round(local_inr_qtl / 100.0, 2)
        msp = item.get("msp_inr_qtl")
        vs_msp = None
        if msp and item["key"] != "sugar":
            vs_msp = round(((local_inr_qtl - msp) / msp) * 100, 1)

        commodities.append(
            {
                "key": item["key"],
                "name": item["name"],
                "emoji": item["emoji"],
                "local_inr_qtl": local_inr_qtl,
                "local_inr_kg": local_inr_kg,
                "local_min_qtl": local_min,
                "local_max_qtl": local_max,
                "local_source": local_source,
                "local_is_live": local_is_live,
                "msp_inr_qtl": msp,
                "vs_msp_pct": vs_msp,
                "global_usd_mt": round(usd_mt, 2),
                "global_inr_qtl": global_inr_qtl,
                "global_inr_kg": global_inr_kg,
                "global_change_pct": change_pct,
                "global_source": global_source,
                "global_is_live": global_source.startswith("Live Global"),
                "global_url": item["global_url"],
                "india_url": item["india_url"],
            }
        )

    official_portals = [
        {
            "name": "e-NAM Live Trade Data",
            "desc": "Pan-India live mandi modal prices across 1,389+ markets",
            "url": "https://www.enam.gov.in/web/dashboard/trade-data",
        },
        {
            "name": "Agmarknet Daily Mandi Prices",
            "desc": "Government of India daily district & commodity arrival prices",
            "url": "https://agmarknet.gov.in/",
        },
        {
            "name": profile["mandi_name"],
            "desc": f"Official state market board for {norm_state}",
            "url": profile["mandi_portal"],
        },
        {
            "name": "FAO Global Food Prices (GIEWS)",
            "desc": "UN Food & Agriculture Organization international price monitor",
            "url": "https://www.fao.org/giews/food-prices/home/en/",
        },
        {
            "name": "TradingEconomics Commodities",
            "desc": "Real-time global futures charts for grains, coffee, cotton & sugar",
            "url": "https://tradingeconomics.com/commodities",
        },
    ]

    return {
        "state": norm_state,
        "district": district or norm_state,
        "updated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "usd_inr": usd_inr,
        "fx_source": fx_source,
        "live_global_feeds": live_global_count,
        "live_mandi_connected": bool(live_mandi_rows),
        "live_mandi_count": len(live_mandi_rows),
        "commodities": commodities,
        "live_mandi_rows": live_mandi_rows[:25],
        "official_portals": official_portals,
    }


# ---------------- GOVERNMENT SCHEMES & LOANS ----------------


def get_schemes_and_loans(state: str = "Tamil Nadu", category: str = "All", query: str = "") -> Dict[str, Any]:
    norm_state = _normalize_state(state)
    q_low = (query or "").strip().lower()

    schemes = []
    for s in GOVT_SCHEMES:
        state_match = "All" in s["states"] or norm_state in s["states"]
        if category and category != "All" and category.lower() not in s["category"].lower():
            continue
        if q_low and q_low not in (s["name"] + " " + s["benefit"] + " " + s["category"] + " " + s["level"]).lower():
            continue
        schemes.append({**s, "recommended_for_state": state_match})

    # Prioritize user's state schemes first, then Central schemes
    schemes.sort(key=lambda x: (0 if (norm_state in x["states"]) else (1 if x["recommended_for_state"] else 2), x["name"]))

    loans = []
    for l in AGRI_LOANS:
        if q_low and q_low not in (l["name"] + " " + l["provider"] + " " + l["subsidy"] + " " + l["eligibility"]).lower():
            continue
        loans.append(l)

    return {
        "state": norm_state,
        "schemes": schemes,
        "loans": loans,
        "total_schemes": len(schemes),
        "total_loans": len(loans),
    }


# ---------------- REAL CROP LEAF / DISEASE IMAGE ANALYSIS ----------------


def _analyze_image_with_gemini(image_bytes: bytes, mime_type: str, crop: str) -> Optional[Dict[str, Any]]:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash"
    b64 = base64.b64encode(image_bytes).decode("ascii")
    prompt = (
        f"You are an expert plant pathologist. Analyze this uploaded image for crop health (user selected crop: '{crop}'). "
        "Respond strictly as valid JSON with these exact keys: "
        '{"health_score": integer 0-100, "status_label": "Healthy|Mild Stress|Moderate Issue|Severe Stress", '
        '"diagnosis": "concise diagnosis name", "confidence": "High|Medium|Low", '
        '"summary": "2-3 sentence observation", '
        '"treatments": ["step 1 organic/cultural", "step 2 preventive", "step 3 chemical option if needed"], '
        '"prevention": ["tip 1", "tip 2"]}. '
        "Be honest if the image is blurry or not a plant."
    )
    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt},
                    {"inline_data": {"mime_type": mime_type, "data": b64}},
                ]
            }
        ],
        "generationConfig": {"temperature": 0.2, "maxOutputTokens": 600},
    }
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        resp = _http_json(url, timeout=18, method="POST", body=payload)
        text = resp["candidates"][0]["content"]["parts"][0]["text"]
        cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", text.strip())
        parsed = json.loads(cleaned)
        parsed["engine"] = f"Gemini Vision AI ({model})"
        parsed["indicators"] = {"ai_vision": True, "crop": crop}
        return parsed
    except Exception:
        return None


def analyze_crop_image(image_base64: str, filename: str = "crop.jpg", crop: str = "General crop") -> Dict[str, Any]:
    # Strip data URL prefix if present
    mime_type = "image/jpeg"
    raw_b64 = image_base64.strip()
    if raw_b64.startswith("data:"):
        header, raw_b64 = raw_b64.split(",", 1)
        if "image/png" in header:
            mime_type = "image/png"
        elif "image/webp" in header:
            mime_type = "image/webp"

    image_bytes = base64.b64decode(raw_b64)

    # First try Gemini Vision AI if API key is configured
    gemini_result = _analyze_image_with_gemini(image_bytes, mime_type, crop)
    if gemini_result:
        return gemini_result

    # Real Computer Vision pixel & color-index analyzer using Pillow + NumPy
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    orig_w, orig_h = img.size
    img_small = img.resize((220, 220))
    arr = np.asarray(img_small, dtype=np.float32)

    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    total_pixels = float(arr.shape[0] * arr.shape[1])

    # Excess Green vegetation index (ExG) — standard agronomic image metric
    exg = 2.0 * g - r - b
    green_mask = (exg > 25) & (g > r * 1.03) & (g > b * 1.08)
    yellow_mask = (r > 125) & (g > 115) & (b < 110) & (np.abs(r - g) < 55) & ((r + g) > 2.4 * b)
    brown_mask = (r > 85) & (r < 195) & (g > 40) & (g < 145) & (b < 95) & (r > g * 1.15) & (g >= b * 0.9)
    white_spot_mask = (r > 205) & (g > 205) & (b > 195) & (np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b) < 25)

    # Edge/texture variance on green/leaf region to spot lesions/spots
    brightness = (0.299 * r + 0.587 * g + 0.114 * b)
    mean_brightness = float(np.mean(brightness))
    green_pct = round(float(np.sum(green_mask)) / total_pixels * 100.0, 1)
    yellow_pct = round(float(np.sum(yellow_mask)) / total_pixels * 100.0, 1)
    brown_pct = round(float(np.sum(brown_mask)) / total_pixels * 100.0, 1)
    white_pct = round(float(np.sum(white_spot_mask)) / total_pixels * 100.0, 1)

    plant_pixels = green_pct + yellow_pct + brown_pct
    if plant_pixels < 12:
        return {
            "health_score": 50,
            "status_label": "Unclear Leaf Region",
            "diagnosis": "Low foliage visibility in uploaded image",
            "confidence": "Low",
            "summary": (
                f"Detected only {plant_pixels:.1f}% leaf-like area ({orig_w}×{orig_h}px). "
                "Please upload a closer, well-lit photo focused directly on the affected leaf or plant stem."
            ),
            "treatments": [
                "Retake photo in natural daylight 15–30 cm from the affected leaf.",
                "Ensure both healthy and affected sections are visible for accurate comparison.",
                "Optionally add GEMINI_API_KEY in backend/.env for deep AI pathology identification.",
            ],
            "prevention": ["Scout plants early morning when light is soft and fungal/pest signs are clear."],
            "indicators": {
                "green_pct": green_pct,
                "yellow_pct": yellow_pct,
                "brown_pct": brown_pct,
                "white_spot_pct": white_pct,
                "brightness": round(mean_brightness, 1),
                "dimensions": f"{orig_w}×{orig_h}",
            },
            "engine": "Local Computer Vision (Pillow + NumPy ExG)",
        }

    # Normalize stress fractions against visible foliage
    rel_yellow = yellow_pct / max(plant_pixels, 1.0) * 100.0
    rel_brown = brown_pct / max(plant_pixels, 1.0) * 100.0

    health_score = 94.0 - (rel_yellow * 0.65) - (rel_brown * 0.95) - (max(0.0, white_pct - 6.0) * 0.55)
    health_score = int(max(18, min(97, round(health_score))))

    if rel_brown >= 22:
        status_label = "Moderate–Severe Lesion Stress"
        diagnosis = f"Necrotic / brown spot damage detected on {crop}"
        confidence = "Medium"
        summary = (
            f"Image analysis shows elevated brown/necrotic area ({brown_pct}% of frame, ~{rel_brown:.0f}% of foliage) "
            "typical of leaf spot, fungal blight, blast, or sunscald/burn stress."
        )
        treatments = [
            "Remove and destroy heavily spotted leaves away from the field to stop spore spread.",
            "Organic spray: Pseudomonas fluorescens (10 g/L) or Neem Oil 3% (30 ml/L + mild soap) during early morning.",
            "Avoid overhead evening irrigation; keep foliage dry overnight.",
            "If spots spread rapidly after rain, consult local KVK for crop-specific copper oxychloride or tricyclazole dosage.",
        ]
    elif rel_yellow >= 24:
        status_label = "Chlorosis / Yellowing Stress"
        diagnosis = f"Significant yellowing (chlorosis) detected on {crop}"
        confidence = "Medium"
        summary = (
            f"Yellow/pale foliage makes up ~{rel_yellow:.0f}% of plant area ({yellow_pct}% of frame). "
            "Common causes include Nitrogen/Iron/Zinc deficiency, early viral curl, root waterlogging, or sucking pests."
        )
        treatments = [
            "Check soil drainage first — waterlogged roots stop nutrient uptake and turn leaves yellow.",
            "Inspect leaf undersides for aphids, whiteflies, or mites; spray Neem Oil 3% if pests are present.",
            "Apply balanced foliar nutrition (e.g., 19:19:19 or Panchagavya 3% / humic acid) after verifying soil pH.",
            "For uniform yellowing of older leaves, split-apply recommended nitrogen instead of a heavy single dose.",
        ]
    elif white_pct >= 18 and green_pct >= 25:
        status_label = "Possible Surface Dust / Mildew"
        diagnosis = f"Pale / whitish patches observed on {crop}"
        confidence = "Low–Medium"
        summary = (
            f"Bright pale zones cover {white_pct}% of the frame alongside {green_pct}% green tissue. "
            "If patches appear powdery on leaves (not just sky/background glare), suspect powdery mildew or mealybugs."
        )
        treatments = [
            "Check whether white areas wipe off cleanly (powdery mildew) or show tiny insects (mealybug).",
            "Spray wettable sulphur (2 g/L) or baking soda + mild neem soap solution as preventive organic care.",
            "Improve airflow between rows through light pruning.",
        ]
    elif health_score >= 78:
        status_label = "Healthy Foliage"
        diagnosis = f"No major visible leaf stress on {crop}"
        confidence = "Medium–High"
        summary = (
            f"Strong green chlorophyll index detected ({green_pct}% healthy green area, low yellowing {yellow_pct}% & brown spots {brown_pct}%). "
            "Continue routine monitoring."
        )
        treatments = [
            "Maintain consistent morning drip irrigation and balanced NPK schedule.",
            "Keep yellow/blue sticky traps installed as low-cost pest early warning.",
            "Re-check leaf undersides weekly during humid weather (>80%).",
        ]
    else:
        status_label = "Mild Foliage Stress"
        diagnosis = f"Early yellowing / minor spot patterns on {crop}"
        confidence = "Medium"
        summary = (
            f"Moderate green coverage ({green_pct}%) with early stress signals ({yellow_pct}% yellow, {brown_pct}% brown). "
            "Catching it now prevents yield loss."
        )
        treatments = [
            "Inspect soil moisture and leaf undersides closely for early insects or fungal rings.",
            "Apply preventive bio-fungicide (Trichoderma / Pseudomonas) or neem oil spray in cool morning hours.",
            "Avoid excess urea application during humid or rainy spells.",
        ]

    return {
        "health_score": health_score,
        "status_label": status_label,
        "diagnosis": diagnosis,
        "confidence": confidence,
        "summary": summary,
        "treatments": treatments,
        "prevention": [
            "Rotate crops with nitrogen-fixing pulses every 2–3 seasons.",
            "Use certified disease-free seeds and treat with Trichoderma viride before sowing.",
            "Confirm serious infections with your nearest Krishi Vigyan Kendra (KVK) agronomist.",
        ],
        "indicators": {
            "green_pct": green_pct,
            "yellow_pct": yellow_pct,
            "brown_pct": brown_pct,
            "white_spot_pct": white_pct,
            "brightness": round(mean_brightness, 1),
            "dimensions": f"{orig_w}×{orig_h}",
        },
        "engine": "Local Computer Vision (Pillow + NumPy ExG) — add GEMINI_API_KEY for full AI pathology",
    }


# ---------------- REAL FREE-FORM AI CHATBOT ----------------


def _wiki_search_summary(query: str) -> Optional[Tuple[str, str]]:
    """Fetch a real live summary from Wikipedia API for open-ended user questions."""
    clean = re.sub(r"[?!.,;:\"'()]+", " ", query).strip()
    if len(clean) < 3:
        return None
    cache_key = f"wiki:{clean.lower()[:60]}"
    cached = _cache_get(cache_key)
    if cached:
        return cached
    try:
        search_url = (
            "https://en.wikipedia.org/w/api.php?action=query&list=search"
            f"&srsearch={urllib.parse.quote(clean)}&srlimit=2&format=json"
        )
        sdata = _http_json(search_url, timeout=6)
        hits = sdata.get("query", {}).get("search", [])
        if not hits:
            return None
        title = hits[0]["title"]
        sum_url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{urllib.parse.quote(title)}"
        summary = _http_json(sum_url, timeout=6)
        extract = summary.get("extract", "").strip()
        page_url = summary.get("content_urls", {}).get("desktop", {}).get("page", "")
        if extract and len(extract) > 40:
            return _cache_set(cache_key, (extract, page_url), 3600)
    except Exception:
        pass
    return None


def _build_system_prompt(context: Dict[str, Any], lang: str) -> str:
    loc = context.get("location") or "Unknown"
    state = context.get("state") or "India"
    weather = context.get("weather") or {}
    soil = context.get("soil") or {}
    season = context.get("season") or detect_season()
    lang_hint = {
        "ta": "Respond in natural Tamil (தமிழ்) or easy Tanglish if user asks in Tanglish.",
        "hi": "Respond in natural Hindi (हिन्दी) or Hinglish if user asks in Hinglish.",
        "en": "Respond in the SAME language the user writes in (English, Tamil, Tanglish, or Hindi!).",
    }.get(lang, "Match the user's language (English, Tamil, Tanglish, or Hindi).")

    return (
        "You are KARSHA AI, a helpful, practical, real-world agricultural & general assistant for farmers. "
        f"{lang_hint} "
        "Be clear, concise, practical, and honest. When recommending government schemes or market portals, include real official URLs (e.g., https://pmkisan.gov.in/, https://pmfby.gov.in/, https://www.enam.gov.in/, https://www.jansamarth.in/, https://soilhealth.dac.gov.in/). "
        "If the user asks ANY non-farming or general question, answer it helpfully and accurately too — never refuse with a canned demo message!\n\n"
        f"USER LIVE FIELD CONTEXT:\n"
        f"- Location: {loc} (State: {state})\n"
        f"- Season: {season}\n"
        f"- Live Weather: {weather.get('temp', 'N/A')}°C, {weather.get('condition', 'N/A')}, Humidity {weather.get('humidity', 'N/A')}%, Wind {weather.get('wind_kmh', 'N/A')} km/h, Rain Chance {weather.get('rain_prob', 'N/A')}%\n"
        f"- Soil Profile: {soil.get('soil_type', 'N/A')}, pH {soil.get('ph', 'N/A')}, N:{soil.get('nitrogen', 'N/A')} P:{soil.get('phosphorus', 'N/A')} K:{soil.get('potassium', 'N/A')}, Moisture:{soil.get('moisture', 'N/A')}\n"
    )


def _call_gemini_chat(message: str, history: List[Dict[str, str]], system_prompt: str) -> Optional[Tuple[str, str]]:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash"
    contents = []
    for h in history[-10:]:
        role = "user" if h.get("role") == "user" else "model"
        txt = (h.get("content") or "").strip()
        if txt:
            contents.append({"role": role, "parts": [{"text": txt}]})
    contents.append({"role": "user", "parts": [{"text": message}]})
    payload = {
        "system_instruction": {"parts": [{"text": system_prompt}]},
        "contents": contents,
        "generationConfig": {"temperature": 0.65, "maxOutputTokens": 900},
    }
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        resp = _http_json(url, timeout=20, method="POST", body=payload)
        text = resp["candidates"][0]["content"]["parts"][0]["text"].strip()
        return (text, f"Gemini AI ({model})")
    except Exception:
        return None


def _call_openai_compat_chat(
    endpoint: str, api_key: str, model: str, label: str, message: str, history: List[Dict[str, str]], system_prompt: str
) -> Optional[Tuple[str, str]]:
    if not api_key:
        return None
    msgs = [{"role": "system", "content": system_prompt}]
    for h in history[-10:]:
        role = "user" if h.get("role") == "user" else "assistant"
        txt = (h.get("content") or "").strip()
        if txt:
            msgs.append({"role": role, "content": txt})
    msgs.append({"role": "user", "content": message})
    payload = {"model": model, "messages": msgs, "temperature": 0.65, "max_tokens": 900}
    try:
        resp = _http_json(
            endpoint,
            timeout=20,
            method="POST",
            headers={"Authorization": f"Bearer {api_key}"},
            body=payload,
        )
        text = resp["choices"][0]["message"]["content"].strip()
        return (text, f"{label} ({model})")
    except Exception:
        return None


def _smart_builtin_answer(message: str, context: Dict[str, Any], lang: str) -> Tuple[str, str]:
    """Intelligent, live-context-aware free-form assistant that works WITHOUT any paid API key."""
    q = message.strip()
    ql = q.lower()
    is_tanglish = any(w in ql for w in ["enna", "epdi", "eppadi", "iruku", "irukku", "panna", "nalla", "vilai", "kadan", "thittam", "mannu", "man ", "mazhai", "payir", "poochi", "sandhai", "sollu", "sollunga", "venum", "kudukura", "inga", "anga"])
    is_tamil = any("\u0b80" <= ch <= "\u0bff" for ch in q) or lang == "ta"

    loc = context.get("location") or "Coimbatore, Tamil Nadu"
    state = _normalize_state(context.get("state") or "Tamil Nadu")
    weather = context.get("weather") or {}
    soil = context.get("soil") or {}
    season = context.get("season") or detect_season()
    lat = context.get("lat")
    lon = context.get("lon")

    # 1. Greetings
    if re.fullmatch(r"(hi|hello|hey|vanakkam|namaste|good morning|good evening|gm|hola|வணக்கம்)[!.\s]*", ql):
        if is_tanglish or is_tamil:
            return (
                f"Vanakkam! Naan **KARSHA AI**. Ungal live location **{loc}** weather ({weather.get('temp', '—')}°C), soil ({soil.get('soil_type', '—')}, pH {soil.get('ph', '—')}), "
                "enna payir nalla varum, local & global market price, government schemes, agri loan, allathu **edhu venalum** free-aa kelunga!",
                "KARSHA Smart Engine (Live Context)",
            )
        return (
            f"Hello! I'm **KARSHA AI**, connected to your live field context (**{loc}**, {weather.get('temp', '—')}°C, {soil.get('soil_type', '—')} soil). "
            "Ask me **anything** — crop selection, soil fixes, pest control, live weather advice, local/global market prices, government schemes, loans, or general knowledge!",
            "KARSHA Smart Engine (Live Context)",
        )

    # 2. Specific crop question (checks all 24 crops in catalog)
    for crop in CROPS_DB:
        names = [crop["id"], crop["name"].lower().split("(")[0].strip()]
        for ln in crop.get("local_names", {}).values():
            names.extend([p.strip().lower() for p in re.split(r"[/()]", ln) if len(p.strip()) >= 3])
        if any(re.search(rf"\b{re.escape(nm)}\b", ql) for nm in names if len(nm) >= 3) or any(
            nm in ql for nm in names if any("\u0b80" <= c <= "\u0bff" or "\u0900" <= c <= "\u097f" for c in nm)
        ):
            msp_text = f"₹{crop['msp_inr_per_qtl']:,}/quintal" if crop.get("msp_inr_per_qtl") else "Market-driven"
            ta_name = crop["local_names"].get("ta", "")
            reply = (
                f"{crop['emoji']} **{crop['name']}** ({ta_name})\n\n"
                f"• **Best Soil:** {', '.join(crop['soil_types'])} (Ideal pH: **{crop['ph_min']}–{crop['ph_max']}**)\n"
                f"• **Climate & Water:** {crop['temp_min']}–{crop['temp_max']}°C | Water need: **{crop['water_need']}**\n"
                f"• **Sowing Window:** {crop['sowing_months']}\n"
                f"• **Spacing:** {crop['spacing']} | **NPK Guide:** {crop['npk']}\n"
                f"• **Duration:** {crop['duration_days']} | **Expected Yield:** {crop['yield_per_acre']}\n"
                f"• **Est. Cost:** ₹{crop['cost_per_acre_inr']:,}/acre | **MSP / Ref Price:** {msp_text}\n\n"
                f"**Pro Tip:** {crop['tips']}\n\n"
                f"For your live soil (**{soil.get('soil_type', 'Loamy')}**, pH {soil.get('ph', '6.8')}), "
                f"{'this crop is a **strong match**!' if soil.get('soil_type') in crop['soil_types'] else 'check drainage and pH adjustments before sowing.'}"
            )
            return (reply, "KARSHA Agronomic Engine (Live Context)")

    # 3. Govt schemes / subsidy
    if any(k in ql for k in ["scheme", "subsidy", "thittam", "yojana", "pm kisan", "pm-kisan", "pmfby", "insurance", "kusum", "drip", "free", "government", "govt", "திட்டம்", "மானியம்"]):
        data = get_schemes_and_loans(state=state)
        top = data["schemes"][:5]
        lines = [f"Here are the top **Government Farming Schemes** active for **{state}**:\n"]
        for s in top:
            lines.append(f"• **{s['name']}** ({s['level']})\n  {s['benefit']}\n  Direct link: {s['official_url']}")
        lines.append("\nOpen the **Schemes & Loans** tab in the sidebar to see all 15+ schemes, documents, helplines & direct application links!")
        return ("\n".join(lines), "KARSHA Schemes Directory")

    # 4. Loans / Credit / KCC / Interest / EMI
    if any(k in ql for k in ["loan", "credit", "kcc", "kadan", "interest", "bank", "emi", "nabard", "jansamarth", "gold loan", "tractor", "கடன்", "வட்டி"]):
        lines = ["Here are the best **Agricultural Loan Options** available:\n"]
        for l in AGRI_LOANS[:4]:
            lines.append(
                f"• **{l['name']}**\n"
                f"  Rate: {l['interest_rate']} | Max: {l['max_amount']}\n"
                f"  Collateral: {l['collateral']} | Apply: {l['official_url']}"
            )
        # Quick EMI math if user typed an amount like "2 lakh" or "50000"
        amt_match = re.search(r"(\d+(?:\.\d+)?)\s*(lakh|lakhs|lac|cr|crore)?", ql)
        if amt_match and ("emi" in ql or "calculate" in ql or "per month" in ql or "lakh" in ql):
            num = float(amt_match.group(1))
            unit = (amt_match.group(2) or "").lower()
            principal = num * 100000 if "l" in unit else (num * 10000000 if "c" in unit else (num if num >= 5000 else 0))
            if principal >= 5000:
                r = 0.04 / 12
                n = 12
                emi = int(principal * r * ((1 + r) ** n) / (((1 + r) ** n) - 1))
                lines.append(f"\n**Quick Estimate (4% KCC, 12 months):** ₹{int(principal):,} loan ≈ **₹{emi:,}/month**!")
        lines.append("\nUse the **EMI & Subsidy Calculator** inside the **Schemes & Loans** page for exact monthly/half-yearly schedules.")
        return ("\n".join(lines), "KARSHA Credit Engine")

    # 5. Market price (local & global)
    if any(k in ql for k in ["price", "rate", "mandi", "market", "vilai", "sandhai", "global", "export", "msp", "விலை", "சந்தை"]):
        mp = get_market_prices(state=state)
        lines = [
            f"Live Market Snapshot for **{state}** (USD/INR: **₹{mp['usd_inr']}** — {mp['fx_source']}):\n"
        ]
        for c in mp["commodities"][:6]:
            tag = "Live" if c["global_is_live"] else "Ref"
            lines.append(
                f"• {c['emoji']} **{c['name']}** — Local: **₹{c['local_inr_qtl']:,}/qtl** (₹{c['local_inr_kg']}/kg) | "
                f"Global ({tag}): **${c['global_usd_mt']}/MT** (₹{c['global_inr_qtl']:,}/qtl)"
            )
        lines.append("\nVerify official live mandi auctions directly:")
        lines.append("• e-NAM: https://www.enam.gov.in/web/dashboard/trade-data")
        lines.append("• Agmarknet: https://agmarknet.gov.in/")
        lines.append("• TradingEconomics Global: https://tradingeconomics.com/commodities")
        return ("\n".join(lines), "KARSHA Live Market Engine")

    # 6. Soil & crop recommendation
    if any(k in ql for k in ["soil", "mann", "man ", "ph", "npk", "fertilizer", "compost", "organic", "plant", "grow", "best crop", "enna payir", "which crop", "மண்", "பயிர்", "உரம்"]):
        stype = soil.get("soil_type") or STATE_PROFILES.get(state, DEFAULT_STATE_PROFILE)["dominant_soil"]
        sph = float(soil.get("ph") or 6.8)
        stemp = float(weather.get("temp") or 29.0)
        rec = recommend_crops(state=state, soil_type=stype, ph=sph, temp_c=stemp, season=season, water="Moderate", limit=5)
        lines = [
            f"Based on your live location **{loc}** ({season} season, **{stype}**, pH **{sph}**, {round(stemp)}°C):\n",
            "**Top Recommended Crops Right Now:**",
        ]
        for c in rec["recommendations"]:
            lines.append(
                f"• {c['emoji']} **{c['name']}** ({c['match_score']}% match) — {', '.join(c['reasons'][:2])} | Est: {c['profit_est']}"
            )
        lines.append("\n**Soil Improvement Tip:**")
        if sph < 5.8:
            lines.append("Your soil leans acidic — consider agricultural lime + vermicompost to unlock phosphorus.")
        elif sph > 7.8:
            lines.append("Your soil leans alkaline — gypsum + green manure (daincha) improves nutrient uptake.")
        else:
            lines.append("Your pH is in a healthy range! Boost organic carbon with FYM/vermicompost and pulse rotation.")
        return ("\n".join(lines), "KARSHA Live Soil & Crop Engine")

    # 7. Weather / Rain / Irrigation
    if any(k in ql for k in ["weather", "rain", "mazhai", "temp", "wind", "humidity", "forecast", "irrigat", "water", "spray", "வானிலை", "மழை", "தண்ணீர்"]):
        if not weather and isinstance(lat, (int, float)) and isinstance(lon, (int, float)):
            weather = get_live_weather(lat, lon).get("current", {})
        lines = [
            f"**Live Weather in {loc}:**",
            f"• Temperature: **{weather.get('temp', '—')}°C** (Feels like {weather.get('feels_like', '—')}°C)",
            f"• Condition: **{weather.get('condition', '—')}**",
            f"• Humidity: **{weather.get('humidity', '—')}%** | Wind: **{weather.get('wind_kmh', '—')} km/h**",
            f"• Rain Chance: **{weather.get('rain_prob', '—')}%**",
        ]
        if (weather.get("rain_prob") or 0) >= 55:
            lines.append("\n**Advice:** Rain is likely — pause irrigation, avoid foliar spraying, and check field drainage channels.")
        else:
            lines.append("\n**Advice:** Good window for early morning drip irrigation (5–9 AM) and spraying bio-inputs if wind stays calm.")
        return ("\n".join(lines), "KARSHA Live Weather Engine")

    # 8. Pest / Disease / Yellow leaf
    if any(k in ql for k in ["pest", "disease", "yellow", "spot", "fungus", "blight", "blast", "worm", "borer", "poochi", "aphid", "whitefly", "mildew", "rot", "பூச்சி", "நோய்"]):
        return (
            "Here is a practical **Integrated Pest & Disease Management (IPM)** plan:\n\n"
            "1. **Upload a leaf photo** in the **Crop Health** page — KARSHA will run visual chlorosis/lesion analysis immediately.\n"
            "2. **First-line organic spray:** Neem Oil 3% (30 ml/L + 1 ml mild soap) early morning on leaf undersides controls whiteflies, aphids, thrips & mites.\n"
            "3. **Fungal spots / yellowing:** Spray *Pseudomonas fluorescens* (10 g/L) or *Trichoderma viride* (5 g/L). Improve drainage & reduce excess urea.\n"
            "4. **Borers & moths:** Install 5 pheromone traps or 1 solar insect light trap per acre.\n"
            "5. Tell me the **exact crop name + symptom** (e.g., *'rice yellow leaves'* or *'tomato leaf curl'*) for more tailored guidance!",
            "KARSHA IPM Knowledge Engine",
        )

    # 9. Open-ended ANY question — use live Wikipedia REST lookup!
    wiki = _wiki_search_summary(q)
    if wiki:
        extract, wiki_url = wiki
        short = extract[:650] + ("..." if len(extract) > 650 else "")
        reply = f"{short}\n\n"
        if wiki_url:
            reply += f"Source: {wiki_url}\n\n"
        reply += (
            f"*(Tip: For deeper conversational LLM replies tailored to {loc}, you can also add a free `GEMINI_API_KEY` or `GROQ_API_KEY` inside `backend/.env`.)*"
        )
        return (reply, "KARSHA Live Knowledge Search (Wikipedia)")

    # 10. Helpful general fallback that acknowledges the exact question (never a canned demo refusal!)
    return (
        f"Great question about **\"{q}\"**!\n\n"
        f"Using your current field context (**{loc}**, {season} season, {soil.get('soil_type', 'Loamy')} soil, pH {soil.get('ph', '6.8')}):\n"
        "• I can give detailed step-by-step advice for **any crop** (rice, wheat, cotton, maize, turmeric, banana, tomato, onion, coconut, coffee, millets, pulses, etc.).\n"
        "• Ask about **soil pH/NPK**, **local & global market prices**, **government schemes**, **KCC/agri loans & EMI**, **live weather**, or **pest/disease symptoms**.\n"
        "• You can also add a free **Gemini (`GEMINI_API_KEY`)** or **Groq (`GROQ_API_KEY`)** key in `backend/.env` to unlock full generative LLM answers for completely open-ended conversations!",
        "KARSHA Smart Engine",
    )


def answer_chat(
    message: str,
    history: List[Dict[str, str]],
    context: Dict[str, Any],
    lang: str = "en",
) -> Tuple[str, str]:
    system_prompt = _build_system_prompt(context, lang)

    # 1. Try Gemini API if configured
    res = _call_gemini_chat(message, history, system_prompt)
    if res:
        return res

    # 2. Try Groq (fast free tier OpenAI-compatible) if configured
    groq_key = os.getenv("GROQ_API_KEY", "").strip()
    if groq_key:
        groq_model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile").strip() or "llama-3.3-70b-versatile"
        res = _call_openai_compat_chat(
            "https://api.groq.com/openai/v1/chat/completions",
            groq_key,
            groq_model,
            "Groq AI",
            message,
            history,
            system_prompt,
        )
        if res:
            return res

    # 3. Try OpenAI if configured
    openai_key = os.getenv("OPENAI_API_KEY", "").strip()
    if openai_key:
        openai_model = os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip() or "gpt-4o-mini"
        res = _call_openai_compat_chat(
            "https://api.openai.com/v1/chat/completions",
            openai_key,
            openai_model,
            "OpenAI",
            message,
            history,
            system_prompt,
        )
        if res:
            return res

    # 4. Smart built-in engine + real live Wikipedia search + live field context
    return _smart_builtin_answer(message, context, lang)


def get_system_capabilities() -> Dict[str, Any]:
    return {
        "ai_provider": (
            "Gemini API" if os.getenv("GEMINI_API_KEY", "").strip()
            else "Groq AI" if os.getenv("GROQ_API_KEY", "").strip()
            else "OpenAI" if os.getenv("OPENAI_API_KEY", "").strip()
            else "KARSHA Smart Engine + Live Wikipedia Search"
        ),
        "llm_key_configured": bool(
            os.getenv("GEMINI_API_KEY", "").strip()
            or os.getenv("GROQ_API_KEY", "").strip()
            or os.getenv("OPENAI_API_KEY", "").strip()
        ),
        "gemini_vision_enabled": bool(os.getenv("GEMINI_API_KEY", "").strip()),
        "agmarknet_key_configured": bool(os.getenv("DATA_GOV_API_KEY", "").strip()),
        "live_weather": "Open-Meteo API (No key required)",
        "live_soil": "ISRIC SoilGrids v2.0 + Open-Meteo Soil Moisture (No key required)",
        "live_geocoding": "BigDataCloud / OpenStreetMap Nominatim (No key required)",
        "live_global_markets": "Yahoo Finance Futures + Live USD/INR FX (No key required)",
        "database": "SQLite (karsha.db)",
    }
=======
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
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587

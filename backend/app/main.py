import json
import secrets
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .data_catalog import CROPS_DB
from .db import get_conn, hash_password, init_db, rows_to_dicts, utc_now_iso, verify_password
from .services import (
    analyze_crop_image,
    analyze_soil_values,
    answer_chat,
    detect_season,
    get_live_soil,
    get_live_weather,
    get_market_prices,
    get_schemes_and_loans,
    get_system_capabilities,
    recommend_crops,
    reverse_geocode,
    search_places,
)

init_db()

app = FastAPI(
    title="KARSHA AI",
    description="Real-time Smart Agriculture Platform API with live location, weather, soil, crops, markets, schemes, loans, AI chat, vision analysis, and SQLite persistence.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------- Pydantic Request Models ----------------


class SignupIn(BaseModel):
    name: str = Field(..., min_length=1)
    identifier: str = Field(..., min_length=3)  # phone or email
    password: str = Field(..., min_length=4)
    role: str = "Farmer"
    state: str = "Tamil Nadu"
    district: str = "Coimbatore"
    land_size: str = ""
    language: str = "en"


class LoginIn(BaseModel):
    identifier: str = Field(..., min_length=3)  # phone or email
    password: str = Field(..., min_length=1)


class ProfileIn(BaseModel):
    name: str = Field(..., min_length=1)
    phone: str = ""
    email: str = ""
    role: str = "Farmer"
    state: str = "Tamil Nadu"
    district: str = "Coimbatore"
    land_size: str = ""
    language: str = "en"
    business_name: str = ""
    business_desc: str = ""


class FarmIn(BaseModel):
    name: str = Field(..., min_length=1)
    location: str = Field(..., min_length=1)
    state: str = ""
    lat: Optional[float] = None
    lon: Optional[float] = None
    area_acres: float = 1.0
    soil_type: str = "Clay loam"
    irrigation: str = "Borewell / Drip"
    current_crop: str = ""
    notes: str = ""


class TaskIn(BaseModel):
    farm_id: Optional[int] = None
    title: str = Field(..., min_length=1)
    category: str = "Field work"
    due_date: str = ""
    priority: str = "Medium"
    status: str = "Pending"
    notes: str = ""


class TaskStatusIn(BaseModel):
    status: str


class SoilAnalyzeIn(BaseModel):
    location: str = "Coimbatore, Tamil Nadu"
    lat: Optional[float] = None
    lon: Optional[float] = None
    soil_type: str = "Red soil"
    ph: float = 6.8
    nitrogen: str = "Medium"
    phosphorus: str = "Medium"
    potassium: str = "Medium"
    organic_carbon: Optional[float] = None
    clay_pct: Optional[float] = None
    sand_pct: Optional[float] = None
    silt_pct: Optional[float] = None
    moisture: str = "Adequate"
    crop: str = "Rice"
    source: str = "User entered"
    save: bool = True


class CropRecommendIn(BaseModel):
    state: str = "Tamil Nadu"
    soil_type: str = "Red soil"
    ph: float = 6.8
    temp_c: float = 29.0
    season: str = ""
    water: str = "Moderate"
    limit: int = 8


class CropPlanIn(BaseModel):
    location: str
    soil_type: str = ""
    season: str = ""
    water: str = ""
    crop_name: str
    match_score: int = 0
    expected_yield: str = ""
    profit_est: str = ""
    notes: str = ""


class DiseaseAnalyzeIn(BaseModel):
    image_base64: str = Field(..., min_length=20)
    filename: str = "leaf.jpg"
    crop: str = "General crop"
    save: bool = True


class ListingIn(BaseModel):
    name: str = Field(..., min_length=2)
    cat: str = "Soil care"
    price_value: float = Field(..., ge=0)
    unit: str = "unit"
    seller: str = Field(..., min_length=1)
    seller_phone: str = ""
    location: str = ""
    tag: str = "Local"
    icon: str = "🌾"
    description: str = ""


class EnquiryIn(BaseModel):
    listing_id: Optional[int] = None
    product_name: str
    buyer_name: str = "Farmer"
    buyer_phone: str = ""
    message: str = ""


class EnquiryStatusIn(BaseModel):
    status: str


class ArticleIn(BaseModel):
    title: str = Field(..., min_length=3)
    cat: str = "Farming tips"
    read_time: str = "5 min read"
    emoji: str = "🌱"
    summary: str = Field(..., min_length=5)
    body: str = Field(..., min_length=10)
    source_url: str = ""


class ChatIn(BaseModel):
    message: str = Field(..., min_length=1)
    session_id: str = "default"
    lang: str = "en"
    context: Dict[str, Any] = Field(default_factory=dict)


# ---------------- HEALTH & STATUS ----------------


@app.get("/")
def home():
    return {"message": "KARSHA AI v2.0 Backend Running", "docs": "/docs"}


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "backend": "Python FastAPI",
        "application": "KARSHA AI",
        "version": "2.0.0",
        "season": detect_season(),
        "capabilities": get_system_capabilities(),
    }


# ---------------- LIVE LOCATION, WEATHER, SOIL & CROPS ----------------


@app.get("/api/location/reverse")
def api_reverse_geocode(lat: float = Query(...), lon: float = Query(...)):
    return reverse_geocode(lat, lon)


@app.get("/api/location/search")
def api_search_places(q: str = Query(..., min_length=2)):
    return {"results": search_places(q)}


@app.get("/api/weather/live")
def api_weather_live(lat: float = Query(...), lon: float = Query(...)):
    return get_live_weather(lat, lon)


@app.get("/api/soil/live")
def api_soil_live(lat: float = Query(...), lon: float = Query(...), state: str = Query("")):
    return get_live_soil(lat, lon, state)


@app.post("/api/soil/analyze")
def api_soil_analyze(payload: SoilAnalyzeIn):
    analysis = analyze_soil_values(payload.model_dump())
    saved_id = None
    if payload.save:
        with get_conn() as conn:
            cur = conn.execute(
                """
                INSERT INTO soil_reports
                (location, lat, lon, soil_type, ph, nitrogen, phosphorus, potassium, organic_carbon, clay_pct, sand_pct, silt_pct, moisture, crop, source, analysis_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    payload.location,
                    payload.lat,
                    payload.lon,
                    payload.soil_type,
                    payload.ph,
                    payload.nitrogen,
                    payload.phosphorus,
                    payload.potassium,
                    payload.organic_carbon,
                    payload.clay_pct,
                    payload.sand_pct,
                    payload.silt_pct,
                    payload.moisture,
                    payload.crop,
                    payload.source,
                    json.dumps(analysis),
                    utc_now_iso(),
                ),
            )
            saved_id = cur.lastrowid
    return {"analysis": analysis, "saved_id": saved_id}


@app.get("/api/soil/reports")
def api_soil_reports():
    with get_conn() as conn:
        rows = rows_to_dicts(conn.execute("SELECT * FROM soil_reports ORDER BY id DESC LIMIT 30").fetchall())
    for r in rows:
        try:
            r["analysis"] = json.loads(r.get("analysis_json") or "{}")
        except Exception:
            r["analysis"] = {}
    return {"reports": rows}


@app.delete("/api/soil/reports/{report_id}")
def api_delete_soil_report(report_id: int):
    with get_conn() as conn:
        conn.execute("DELETE FROM soil_reports WHERE id = ?", (report_id,))
    return {"deleted": True}


@app.post("/api/crops/recommend")
def api_crops_recommend(payload: CropRecommendIn):
    return recommend_crops(
        state=payload.state,
        soil_type=payload.soil_type,
        ph=payload.ph,
        temp_c=payload.temp_c,
        season=payload.season,
        water=payload.water,
        limit=payload.limit,
    )


@app.get("/api/crops/catalog")
def api_crops_catalog():
    return {"crops": CROPS_DB, "season": detect_season()}


@app.get("/api/crops/plans")
def api_get_crop_plans():
    with get_conn() as conn:
        rows = rows_to_dicts(conn.execute("SELECT * FROM crop_plans ORDER BY id DESC LIMIT 50").fetchall())
    return {"plans": rows}


@app.post("/api/crops/plans")
def api_create_crop_plan(payload: CropPlanIn):
    with get_conn() as conn:
        cur = conn.execute(
            """
            INSERT INTO crop_plans
            (location, soil_type, season, water, crop_name, match_score, expected_yield, profit_est, status, notes, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Planned', ?, ?)
            """,
            (
                payload.location,
                payload.soil_type,
                payload.season,
                payload.water,
                payload.crop_name,
                payload.match_score,
                payload.expected_yield,
                payload.profit_est,
                payload.notes,
                utc_now_iso(),
            ),
        )
        return {"id": cur.lastrowid, "saved": True}


@app.delete("/api/crops/plans/{plan_id}")
def api_delete_crop_plan(plan_id: int):
    with get_conn() as conn:
        conn.execute("DELETE FROM crop_plans WHERE id = ?", (plan_id,))
    return {"deleted": True}


# ---------------- ONE-SHOT LIVE SNAPSHOT (Super fast initial load!) ----------------


@app.get("/api/live/snapshot")
def api_live_snapshot(lat: float = Query(...), lon: float = Query(...)):
    place = reverse_geocode(lat, lon)
    weather = get_live_weather(lat, lon)
    soil = get_live_soil(lat, lon, place.get("state", ""))
    season = detect_season()
    crops = recommend_crops(
        state=place.get("state", "Tamil Nadu"),
        soil_type=soil.get("soil_type", "Red soil"),
        ph=float(soil.get("ph", 6.8)),
        temp_c=float(weather.get("current", {}).get("temp", 29.0)),
        season=season,
        water="High" if (weather.get("rain_mm_3d", 0) >= 20) else "Moderate",
        limit=6,
    )
    return {
        "place": place,
        "season": season,
        "weather": weather,
        "soil": soil,
        "crops": crops,
    }


# ---------------- MARKET PRICES (LOCAL & GLOBAL) ----------------


@app.get("/api/market/prices")
def api_market_prices(
    state: str = Query("Tamil Nadu"),
    district: str = Query(""),
    q: str = Query(""),
):
    return get_market_prices(state=state, district=district, query=q)


# ---------------- GOVT SCHEMES & LOANS ----------------


@app.get("/api/schemes")
def api_schemes(
    state: str = Query("Tamil Nadu"),
    category: str = Query("All"),
    q: str = Query(""),
):
    return get_schemes_and_loans(state=state, category=category, query=q)


# ---------------- CROP HEALTH / DISEASE ANALYSIS ----------------


@app.post("/api/disease/analyze")
def api_disease_analyze(payload: DiseaseAnalyzeIn):
    try:
        result = analyze_crop_image(payload.image_base64, payload.filename, payload.crop)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Unable to process image: {e}")

    saved_id = None
    if payload.save:
        with get_conn() as conn:
            cur = conn.execute(
                """
                INSERT INTO disease_scans
                (crop, filename, health_score, status_label, diagnosis, confidence, engine, indicators_json, treatments_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    payload.crop,
                    payload.filename,
                    int(result.get("health_score", 0)),
                    result.get("status_label", ""),
                    result.get("diagnosis", ""),
                    result.get("confidence", ""),
                    result.get("engine", ""),
                    json.dumps(result.get("indicators", {})),
                    json.dumps(result.get("treatments", [])),
                    utc_now_iso(),
                ),
            )
            saved_id = cur.lastrowid
    return {"result": result, "saved_id": saved_id}


@app.get("/api/disease/scans")
def api_get_disease_scans():
    with get_conn() as conn:
        rows = rows_to_dicts(conn.execute("SELECT * FROM disease_scans ORDER BY id DESC LIMIT 30").fetchall())
    for r in rows:
        try:
            r["indicators"] = json.loads(r.get("indicators_json") or "{}")
            r["treatments"] = json.loads(r.get("treatments_json") or "[]")
        except Exception:
            r["indicators"] = {}
            r["treatments"] = []
    return {"scans": rows}


@app.delete("/api/disease/scans/{scan_id}")
def api_delete_disease_scan(scan_id: int):
    with get_conn() as conn:
        conn.execute("DELETE FROM disease_scans WHERE id = ?", (scan_id,))
    return {"deleted": True}


# ---------------- AI CHATBOT (FREE-FORM, PERSISTENT) ----------------


@app.get("/api/chat/history")
def api_chat_history(session_id: str = Query("default")):
    with get_conn() as conn:
        rows = rows_to_dicts(
            conn.execute(
                "SELECT * FROM chat_messages WHERE session_id = ? ORDER BY id ASC LIMIT 200",
                (session_id,),
            ).fetchall()
        )
    return {"messages": rows, "capabilities": get_system_capabilities()}


@app.post("/api/chat")
def api_chat(payload: ChatIn):
    with get_conn() as conn:
        prev_rows = rows_to_dicts(
            conn.execute(
                "SELECT role, content FROM chat_messages WHERE session_id = ? ORDER BY id DESC LIMIT 12",
                (payload.session_id,),
            ).fetchall()
        )
        history = list(reversed(prev_rows))
        ctx_loc = payload.context.get("location") or "Unknown"
        now = utc_now_iso()

        conn.execute(
            """
            INSERT INTO chat_messages (session_id, role, content, context_summary, engine, created_at)
            VALUES (?, 'user', ?, ?, 'user', ?)
            """,
            (payload.session_id, payload.message.strip(), ctx_loc, now),
        )

    reply_text, engine_label = answer_chat(
        message=payload.message.strip(),
        history=history,
        context=payload.context,
        lang=payload.lang,
    )

    with get_conn() as conn:
        cur = conn.execute(
            """
            INSERT INTO chat_messages (session_id, role, content, context_summary, engine, created_at)
            VALUES (?, 'bot', ?, ?, ?, ?)
            """,
            (payload.session_id, reply_text, ctx_loc, engine_label, utc_now_iso()),
        )
        bot_id = cur.lastrowid

    return {"id": bot_id, "role": "bot", "content": reply_text, "engine": engine_label}


@app.delete("/api/chat/history")
def api_clear_chat(session_id: str = Query("default")):
    with get_conn() as conn:
        conn.execute("DELETE FROM chat_messages WHERE session_id = ?", (session_id,))
        conn.execute(
            """
            INSERT INTO chat_messages (session_id, role, content, context_summary, engine, created_at)
            VALUES (?, 'bot', ?, 'New conversation', 'KARSHA AI', ?)
            """,
            (
                session_id,
                "Fresh chat started! Ask me **anything** — crops, soil, live weather, local/global market prices, government schemes, loans, or general questions in English, Tamil, Tanglish, or Hindi.",
                utc_now_iso(),
            ),
        )
    return {"cleared": True}


# ---------------- MARKETPLACE LISTINGS & ENQUIRIES ----------------


@app.get("/api/marketplace/listings")
def api_get_listings(cat: str = Query("All"), q: str = Query("")):
    with get_conn() as conn:
        rows = rows_to_dicts(conn.execute("SELECT * FROM marketplace_listings ORDER BY id DESC").fetchall())
    out = []
    q_low = q.strip().lower()
    for r in rows:
        if cat and cat != "All" and r["cat"].lower() != cat.lower():
            continue
        if q_low and q_low not in (r["name"] + " " + r["seller"] + " " + r["description"] + " " + r["location"]).lower():
            continue
        out.append(r)
    return {"listings": out}


@app.post("/api/marketplace/listings")
def api_create_listing(payload: ListingIn):
    price_label = f"₹{int(payload.price_value):,}" if payload.price_value == int(payload.price_value) else f"₹{payload.price_value:,.2f}"
    with get_conn() as conn:
        cur = conn.execute(
            """
            INSERT INTO marketplace_listings
            (name, cat, price_label, price_value, unit, seller, seller_phone, location, tag, icon, description, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', ?)
            """,
            (
                payload.name.strip(),
                payload.cat,
                price_label,
                payload.price_value,
                payload.unit,
                payload.seller.strip(),
                payload.seller_phone.strip(),
                payload.location.strip(),
                payload.tag or "Local",
                payload.icon or "🌾",
                payload.description.strip(),
                utc_now_iso(),
            ),
        )
        row = dict(conn.execute("SELECT * FROM marketplace_listings WHERE id = ?", (cur.lastrowid,)).fetchone())
    return {"listing": row}


@app.delete("/api/marketplace/listings/{listing_id}")
def api_delete_listing(listing_id: int):
    with get_conn() as conn:
        conn.execute("DELETE FROM marketplace_listings WHERE id = ?", (listing_id,))
    return {"deleted": True}


@app.get("/api/enquiries")
def api_get_enquiries():
    with get_conn() as conn:
        rows = rows_to_dicts(conn.execute("SELECT * FROM enquiries ORDER BY id DESC").fetchall())
    return {"enquiries": rows}


@app.post("/api/enquiries")
def api_create_enquiry(payload: EnquiryIn):
    with get_conn() as conn:
        cur = conn.execute(
            """
            INSERT INTO enquiries (listing_id, product_name, buyer_name, buyer_phone, message, status, created_at)
            VALUES (?, ?, ?, ?, ?, 'New', ?)
            """,
            (
                payload.listing_id,
                payload.product_name,
                payload.buyer_name or "Farmer",
                payload.buyer_phone,
                payload.message,
                utc_now_iso(),
            ),
        )
        row = dict(conn.execute("SELECT * FROM enquiries WHERE id = ?", (cur.lastrowid,)).fetchone())
    return {"enquiry": row}


@app.patch("/api/enquiries/{enquiry_id}")
def api_update_enquiry(enquiry_id: int, payload: EnquiryStatusIn):
    with get_conn() as conn:
        conn.execute("UPDATE enquiries SET status = ? WHERE id = ?", (payload.status, enquiry_id))
    return {"updated": True}


# ---------------- KNOWLEDGE HUB ARTICLES ----------------


@app.get("/api/articles")
def api_get_articles(cat: str = Query("All"), q: str = Query("")):
    with get_conn() as conn:
        rows = rows_to_dicts(conn.execute("SELECT * FROM articles ORDER BY id DESC").fetchall())
    out = []
    q_low = q.strip().lower()
    for r in rows:
        if cat and cat != "All" and r["cat"].lower() != cat.lower():
            continue
        if q_low and q_low not in (r["title"] + " " + r["summary"] + " " + r["cat"]).lower():
            continue
        out.append(r)
    return {"articles": out}


@app.post("/api/articles")
def api_create_article(payload: ArticleIn):
    with get_conn() as conn:
        cur = conn.execute(
            """
            INSERT INTO articles (title, cat, read_time, emoji, summary, body, source_url, bookmarked, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
            """,
            (
                payload.title.strip(),
                payload.cat.strip(),
                payload.read_time,
                payload.emoji,
                payload.summary.strip(),
                payload.body.strip(),
                payload.source_url.strip(),
                utc_now_iso(),
            ),
        )
        row = dict(conn.execute("SELECT * FROM articles WHERE id = ?", (cur.lastrowid,)).fetchone())
    return {"article": row}


@app.patch("/api/articles/{article_id}/bookmark")
def api_toggle_bookmark(article_id: int):
    with get_conn() as conn:
        row = conn.execute("SELECT bookmarked FROM articles WHERE id = ?", (article_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Article not found")
        next_val = 0 if row[0] else 1
        conn.execute("UPDATE articles SET bookmarked = ? WHERE id = ?", (next_val, article_id))
    return {"bookmarked": bool(next_val)}


@app.delete("/api/articles/{article_id}")
def api_delete_article(article_id: int):
    with get_conn() as conn:
        conn.execute("DELETE FROM articles WHERE id = ?", (article_id,))
    return {"deleted": True}


# ---------------- AUTHENTICATION (SIGN UP, LOGIN, SESSION) ----------------


def _sanitize_user(row: Any) -> Optional[Dict[str, Any]]:
    if not row:
        return None
    d = dict(row)
    d.pop("password_hash", None)
    return d


def _get_user_by_token(authorization: Optional[str]) -> Optional[Dict[str, Any]]:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    token = authorization.split(" ", 1)[1].strip()
    if not token:
        return None
    with get_conn() as conn:
        row = conn.execute(
            """
            SELECT u.* FROM sessions s
            JOIN users u ON u.id = s.user_id
            WHERE s.token = ?
            """,
            (token,),
        ).fetchone()
    return _sanitize_user(row)


@app.post("/api/auth/signup")
def api_signup(payload: SignupIn):
    ident = payload.identifier.strip()
    is_email = "@" in ident
    email = ident.lower() if is_email else ""
    phone = "" if is_email else ident
    pw_hash = hash_password(payload.password)
    now = utc_now_iso()

    with get_conn() as conn:
        if email:
            dup = conn.execute("SELECT id FROM users WHERE LOWER(email) = ?", (email,)).fetchone()
        else:
            dup = conn.execute("SELECT id FROM users WHERE phone = ?", (phone,)).fetchone()
        if dup:
            raise HTTPException(status_code=400, detail="An account with this email/phone already exists. Please log in.")

        cur = conn.execute(
            """
            INSERT INTO users (name, phone, email, password_hash, role, state, district, land_size, language, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload.name.strip(),
                phone,
                email,
                pw_hash,
                payload.role,
                payload.state,
                payload.district,
                payload.land_size,
                payload.language,
                now,
            ),
        )
        uid = cur.lastrowid
        token = secrets.token_urlsafe(32)
        conn.execute("INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)", (token, uid, now))
        user = _sanitize_user(conn.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone())
    return {"token": token, "user": user}


@app.post("/api/auth/login")
def api_login(payload: LoginIn):
    ident = payload.identifier.strip()
    with get_conn() as conn:
        row = conn.execute(
            "SELECT * FROM users WHERE LOWER(email) = LOWER(?) OR phone = ? ORDER BY id DESC LIMIT 1",
            (ident, ident),
        ).fetchone()
        if not row or not verify_password(payload.password, row["password_hash"] or ""):
            raise HTTPException(status_code=401, detail="Invalid email/phone or password.")
        token = secrets.token_urlsafe(32)
        conn.execute("INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)", (token, row["id"], utc_now_iso()))
    return {"token": token, "user": _sanitize_user(row)}


@app.get("/api/auth/me")
def api_auth_me(authorization: Optional[str] = Header(default=None)):
    user = _get_user_by_token(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return {"user": user}


@app.post("/api/auth/logout")
def api_logout(authorization: Optional[str] = Header(default=None)):
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()
        with get_conn() as conn:
            conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
    return {"logged_out": True}


# ---------------- PROFILE, FARMS & TASKS ----------------


@app.get("/api/profile")
def api_get_profile(authorization: Optional[str] = Header(default=None)):
    user = _get_user_by_token(authorization)
    if user:
        return {"profile": user}
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM users ORDER BY id DESC LIMIT 1").fetchone()
    return {"profile": _sanitize_user(row)}


@app.post("/api/profile")
def api_save_profile(payload: ProfileIn, authorization: Optional[str] = Header(default=None)):
    now = utc_now_iso()
    user = _get_user_by_token(authorization)
    with get_conn() as conn:
        uid = user["id"] if user else None
        if not uid:
            existing = conn.execute("SELECT id FROM users ORDER BY id DESC LIMIT 1").fetchone()
            uid = existing[0] if existing else None
        if uid:
            conn.execute(
                """
                UPDATE users
                SET name=?, phone=?, email=?, role=?, state=?, district=?, land_size=?, language=?, business_name=?, business_desc=?, updated_at=?
                WHERE id=?
                """,
                (
                    payload.name.strip(),
                    payload.phone.strip(),
                    payload.email.strip(),
                    payload.role,
                    payload.state,
                    payload.district,
                    payload.land_size,
                    payload.language,
                    payload.business_name,
                    payload.business_desc,
                    now,
                    uid,
                ),
            )
        else:
            cur = conn.execute(
                """
                INSERT INTO users (name, phone, email, role, state, district, land_size, language, business_name, business_desc, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    payload.name.strip(),
                    payload.phone.strip(),
                    payload.email.strip(),
                    payload.role,
                    payload.state,
                    payload.district,
                    payload.land_size,
                    payload.language,
                    payload.business_name,
                    payload.business_desc,
                    now,
                ),
            )
            uid = cur.lastrowid
        row = _sanitize_user(conn.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone())
    return {"profile": row}


@app.get("/api/farms")
def api_get_farms():
    with get_conn() as conn:
        rows = rows_to_dicts(conn.execute("SELECT * FROM farms ORDER BY id DESC").fetchall())
    return {"farms": rows}


@app.post("/api/farms")
def api_create_farm(payload: FarmIn):
    with get_conn() as conn:
        cur = conn.execute(
            """
            INSERT INTO farms (name, location, state, lat, lon, area_acres, soil_type, irrigation, current_crop, notes, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload.name.strip(),
                payload.location.strip(),
                payload.state,
                payload.lat,
                payload.lon,
                payload.area_acres,
                payload.soil_type,
                payload.irrigation,
                payload.current_crop,
                payload.notes,
                utc_now_iso(),
            ),
        )
        row = dict(conn.execute("SELECT * FROM farms WHERE id = ?", (cur.lastrowid,)).fetchone())
    return {"farm": row}


@app.delete("/api/farms/{farm_id}")
def api_delete_farm(farm_id: int):
    with get_conn() as conn:
        conn.execute("DELETE FROM farms WHERE id = ?", (farm_id,))
    return {"deleted": True}


@app.get("/api/tasks")
def api_get_tasks():
    with get_conn() as conn:
        rows = rows_to_dicts(conn.execute("SELECT * FROM tasks ORDER BY id DESC").fetchall())
    return {"tasks": rows}


@app.post("/api/tasks")
def api_create_task(payload: TaskIn):
    with get_conn() as conn:
        cur = conn.execute(
            """
            INSERT INTO tasks (farm_id, title, category, due_date, priority, status, notes, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload.farm_id,
                payload.title.strip(),
                payload.category,
                payload.due_date,
                payload.priority,
                payload.status,
                payload.notes,
                utc_now_iso(),
            ),
        )
        row = dict(conn.execute("SELECT * FROM tasks WHERE id = ?", (cur.lastrowid,)).fetchone())
    return {"task": row}


@app.patch("/api/tasks/{task_id}")
def api_update_task(task_id: int, payload: TaskStatusIn):
    with get_conn() as conn:
        conn.execute("UPDATE tasks SET status = ? WHERE id = ?", (payload.status, task_id))
    return {"updated": True}


@app.delete("/api/tasks/{task_id}")
def api_delete_task(task_id: int):
    with get_conn() as conn:
        conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    return {"deleted": True}


# ---------------- ADMIN STATS & OVERVIEW ----------------


@app.get("/api/admin/stats")
def api_admin_stats():
    with get_conn() as conn:
        def cnt(table: str) -> int:
            return int(conn.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0])

        stats = {
            "users": cnt("users"),
            "farms": cnt("farms"),
            "tasks": cnt("tasks"),
            "soil_reports": cnt("soil_reports"),
            "crop_plans": cnt("crop_plans"),
            "disease_scans": cnt("disease_scans"),
            "listings": cnt("marketplace_listings"),
            "enquiries": cnt("enquiries"),
            "articles": cnt("articles"),
            "chat_messages": cnt("chat_messages"),
        }
        recent_enquiries = rows_to_dicts(conn.execute("SELECT * FROM enquiries ORDER BY id DESC LIMIT 10").fetchall())
        recent_scans = rows_to_dicts(conn.execute("SELECT id, crop, health_score, status_label, diagnosis, engine, created_at FROM disease_scans ORDER BY id DESC LIMIT 8").fetchall())

    return {
        "stats": stats,
        "recent_enquiries": recent_enquiries,
        "recent_scans": recent_scans,
        "capabilities": get_system_capabilities(),
    }

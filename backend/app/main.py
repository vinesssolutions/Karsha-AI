<<<<<<< HEAD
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
=======
from contextlib import asynccontextmanager
import json
from pathlib import Path
from typing import Any

from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import desc, func, select, text
from sqlalchemy.orm import Session

from .config import CORS_ORIGINS, DEFAULT_LOCATION, UPLOAD_DIR, get_ai_status
from .database import Base, SessionLocal, engine, get_db
from .models import (
    Article,
    ChatMessage,
    CropPlan,
    DiseaseReport,
    Enquiry,
    FarmTask,
    Product,
    SoilRecord,
    UserProfile,
)
from .realtime import (
    ExternalServiceError,
    analyze_crop_image_live,
    fetch_live_weather,
    generate_live_ai_reply,
    recommend_crops_live,
)
from .schemas import (
    AdminModuleOut,
    AdminOverviewOut,
    ArticleDetailOut,
    ArticleSummaryOut,
    ChatExchangeOut,
    ChatMessageIn,
    ChatMessageOut,
    CropPlanOut,
    CropRecommendIn,
    DiseaseReportIn,
    DiseaseReportOut,
    EnquiryIn,
    EnquiryOut,
    ProductIn,
    ProductOut,
    ProfileIn,
    ProfileOut,
    SoilAnalyzeIn,
    SoilRecordOut,
    SystemStatusOut,
    TaskIn,
    TaskOut,
    TaskPatch,
    WeatherOut,
    WorkspaceSummaryOut,
)
from .seed import seed_database
from .services import (
    WELCOME_MESSAGES,
    analyze_soil_profile,
    build_weather_fallback,
    delete_uploaded_image,
    generate_assistant_reply,
    recommend_crops,
    save_uploaded_image,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_database(db)
    yield


app = FastAPI(
    title="KARSHA AI",
    description="Real-time smart agriculture platform backend API",
    version="2.0.0",
    lifespan=lifespan,
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
)

app.add_middleware(
    CORSMiddleware,
<<<<<<< HEAD
    allow_origins=["*"],
    allow_credentials=False,
=======
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
    allow_methods=["*"],
    allow_headers=["*"],
)


<<<<<<< HEAD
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
=======
def _format_price_inr(value: int) -> str:
    return f"₹{value:,}"


def _serialize_product(p: Product) -> ProductOut:
    return ProductOut(
        id=p.id,
        name=p.name,
        cat=p.category,
        price=p.price_display,
        price_value=p.price_value,
        seller=p.seller,
        tag=p.tag,
        icon=p.icon,
        description=p.description,
        created_at=p.created_at,
    )


def _serialize_soil(r: SoilRecord) -> SoilRecordOut:
    ph_pct = max(4.0, min(100.0, (r.ph / 14.0) * 100.0))
    return SoilRecordOut(
        id=r.id,
        ph=r.ph,
        ph_percent=round(ph_pct, 1),
        nitrogen=r.nitrogen,
        phosphorus=r.phosphorus,
        potassium=r.potassium,
        moisture=r.moisture,
        crop=r.crop,
        status=r.status,
        summary=r.summary,
        recommendations=json.loads(r.recommendations_json),
        created_at=r.created_at,
    )


def _serialize_crop_plan(plan: CropPlan, provider: str = "saved") -> CropPlanOut:
    return CropPlanOut(
        id=plan.id,
        location=plan.location,
        soil_type=plan.soil_type,
        season=plan.season,
        water=plan.water,
        recommendations=json.loads(plan.recommendations_json),
        provider=provider,
        created_at=plan.created_at,
    )


def _serialize_disease_report(
    report: DiseaseReport, provider: str = "saved"
) -> DiseaseReportOut:
    return DiseaseReportOut(
        id=report.id,
        original_filename=report.original_filename,
        content_type=report.content_type,
        size_bytes=report.size_bytes,
        status=report.status,
        summary=report.summary,
        notes=json.loads(report.notes_json),
        provider=provider,
        created_at=report.created_at,
    )


def _try_live_weather(
    location: str | None = None,
    lat: float | None = None,
    lon: float | None = None,
) -> dict[str, Any] | None:
    try:
        return fetch_live_weather(location=location, latitude=lat, longitude=lon)
    except ExternalServiceError:
        return None


def _latest_soil_dict(db: Session) -> dict[str, Any] | None:
    latest = db.scalar(select(SoilRecord).order_by(desc(SoilRecord.id)).limit(1))
    if not latest:
        return None
    return {
        "ph": latest.ph,
        "nitrogen": latest.nitrogen,
        "phosphorus": latest.phosphorus,
        "potassium": latest.potassium,
        "moisture": latest.moisture,
        "crop": latest.crop,
    }
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587


@app.get("/")
def home():
<<<<<<< HEAD
    return {"message": "KARSHA AI v2.0 Backend Running", "docs": "/docs"}
=======
    return {"message": "KARSHA AI Backend Running", "version": "2.0.0"}
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587


@app.get("/api/health")
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    ai = get_ai_status()
    return {
        "status": "healthy",
        "backend": "Python FastAPI",
<<<<<<< HEAD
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
=======
        "database": "SQLite",
        "weather_provider": "open-meteo",
        "ai_provider": ai["provider"],
        "ai_configured": ai["configured"],
        "application": "KARSHA AI",
    }


@app.get("/api/system/status", response_model=SystemStatusOut)
def system_status():
    ai = get_ai_status()
    return SystemStatusOut(
        weather_live=True,
        weather_provider="open-meteo",
        geocoding_provider="open-meteo + nominatim",
        ai_configured=ai["configured"],
        ai_provider=ai["provider"],
        ai_model=ai["model"],
        vision_configured=ai["vision_configured"],
        database="sqlite",
    )


# ---------- Profile / Auth (Demo) ----------
@app.get("/api/auth/profile", response_model=ProfileOut | None)
def get_profile(db: Session = Depends(get_db)):
    return db.scalar(select(UserProfile).order_by(desc(UserProfile.updated_at)).limit(1))


@app.post("/api/auth/profile", response_model=ProfileOut)
def save_profile(payload: ProfileIn, db: Session = Depends(get_db)):
    profile = db.scalar(select(UserProfile).order_by(desc(UserProfile.updated_at)).limit(1))
    if profile is None:
        profile = UserProfile(
            name=payload.name.strip(),
            role=payload.role.strip(),
            location=payload.location.strip(),
        )
        db.add(profile)
    else:
        profile.name = payload.name.strip()
        profile.role = payload.role.strip()
        profile.location = payload.location.strip()
    db.commit()
    db.refresh(profile)
    return profile


# ---------- AI Assistant (Live Gemini / OpenAI + Live Weather Context) ----------
@app.get("/api/assistant/messages", response_model=list[ChatMessageOut])
def list_messages(db: Session = Depends(get_db)):
    return list(db.scalars(select(ChatMessage).order_by(ChatMessage.id.asc())))


@app.post(
    "/api/assistant/messages",
    response_model=ChatExchangeOut,
    status_code=status.HTTP_201_CREATED,
)
def send_message(payload: ChatMessageIn, db: Session = Depends(get_db)):
    clean_text = payload.text.strip()
    if not clean_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message text cannot be empty.",
        )

    profile = db.scalar(select(UserProfile).order_by(desc(UserProfile.updated_at)).limit(1))
    target_location = payload.location or (profile.location if profile else DEFAULT_LOCATION)
    weather = _try_live_weather(location=target_location, lat=payload.lat, lon=payload.lon)
    soil = _latest_soil_dict(db)

    recent_rows = list(db.scalars(select(ChatMessage).order_by(desc(ChatMessage.id)).limit(10)))
    history = [{"sender": r.sender, "text": r.text} for r in reversed(recent_rows)]

    provider = "rule-based"
    try:
        reply_text, provider = generate_live_ai_reply(
            text=clean_text,
            lang=payload.lang,
            history=history,
            weather=weather,
            soil=soil,
        )
    except ExternalServiceError:
        reply_text = generate_assistant_reply(clean_text, payload.lang, weather=weather)

    user_msg = ChatMessage(sender="user", text=clean_text, lang=payload.lang)
    bot_msg = ChatMessage(sender="bot", text=reply_text, lang=payload.lang)

    db.add_all([user_msg, bot_msg])
    db.commit()
    db.refresh(user_msg)
    db.refresh(bot_msg)
    return ChatExchangeOut(
        user_message=user_msg,
        bot_message=bot_msg,
        ai_provider=provider,
        location_used=weather["location"] if weather else target_location,
    )


@app.delete("/api/assistant/messages", response_model=list[ChatMessageOut])
def clear_messages(
    lang: str = Query(default="en", pattern="^(en|ta|hi)$"),
    db: Session = Depends(get_db),
):
    db.query(ChatMessage).delete()
    welcome = ChatMessage(
        sender="bot",
        text=WELCOME_MESSAGES.get(lang, WELCOME_MESSAGES["en"]),
        lang=lang,
    )
    db.add(welcome)
    db.commit()
    db.refresh(welcome)
    return [welcome]


# ---------- Real-Time Weather (Open-Meteo + GPS / City Search) ----------
@app.get("/api/weather", response_model=WeatherOut)
def get_weather(
    location: str = Query(default=DEFAULT_LOCATION, max_length=160),
    lat: float | None = Query(default=None, ge=-90.0, le=90.0),
    lon: float | None = Query(default=None, ge=-180.0, le=180.0),
):
    try:
        return fetch_live_weather(
            location=None if (lat is not None and lon is not None) else location,
            latitude=lat,
            longitude=lon,
        )
    except ExternalServiceError:
        return build_weather_fallback(location)


# ---------- Soil Analysis (Location & Live Weather-Aware) ----------
@app.get("/api/soil/records", response_model=list[SoilRecordOut])
def list_soil_records(db: Session = Depends(get_db)):
    rows = db.scalars(select(SoilRecord).order_by(desc(SoilRecord.id)).limit(10))
    return [_serialize_soil(r) for r in rows]


@app.post(
    "/api/soil/analyze",
    response_model=SoilRecordOut,
    status_code=status.HTTP_201_CREATED,
)
def analyze_soil(payload: SoilAnalyzeIn, db: Session = Depends(get_db)):
    profile = db.scalar(select(UserProfile).order_by(desc(UserProfile.updated_at)).limit(1))
    target_location = payload.location or (profile.location if profile else DEFAULT_LOCATION)
    weather = _try_live_weather(location=target_location, lat=payload.lat, lon=payload.lon)

    status_label, summary, recommendations = analyze_soil_profile(
        ph=payload.ph,
        nitrogen=payload.nitrogen,
        phosphorus=payload.phosphorus,
        potassium=payload.potassium,
        moisture=payload.moisture,
        crop=payload.crop,
        weather=weather,
    )
    record = SoilRecord(
        ph=payload.ph,
        nitrogen=payload.nitrogen,
        phosphorus=payload.phosphorus,
        potassium=payload.potassium,
        moisture=payload.moisture,
        crop=payload.crop.strip(),
        status=status_label,
        summary=summary,
        recommendations_json=json.dumps(recommendations),
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return _serialize_soil(record)


# ---------- Crop Guidance (Live AI + Live Weather-Aware) ----------
@app.get("/api/crops/plans", response_model=list[CropPlanOut])
def list_crop_plans(db: Session = Depends(get_db)):
    rows = db.scalars(select(CropPlan).order_by(desc(CropPlan.id)).limit(10))
    return [_serialize_crop_plan(r, provider="saved") for r in rows]


@app.post(
    "/api/crops/recommend",
    response_model=CropPlanOut,
    status_code=status.HTTP_201_CREATED,
)
def create_crop_plan(payload: CropRecommendIn, db: Session = Depends(get_db)):
    clean_location = payload.location.strip()
    weather = _try_live_weather(location=clean_location, lat=payload.lat, lon=payload.lon)
    soil_record = _latest_soil_dict(db)

    provider = "rule-based+live-weather" if weather else "rule-based"
    try:
        options, provider = recommend_crops_live(
            location=weather["location"] if weather else clean_location,
            soil_type=payload.soil.strip(),
            season=payload.season.strip(),
            water=payload.water.strip(),
            weather=weather,
            soil_record=soil_record,
        )
    except ExternalServiceError:
        options = recommend_crops(
            location=weather["location"] if weather else clean_location,
            soil_type=payload.soil.strip(),
            season=payload.season.strip(),
            water=payload.water.strip(),
            weather=weather,
        )

    plan = CropPlan(
        location=weather["location"] if weather else clean_location,
        soil_type=payload.soil.strip(),
        season=payload.season.strip(),
        water=payload.water.strip(),
        recommendations_json=json.dumps(options),
    )
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return _serialize_crop_plan(plan, provider=provider)


# ---------- Crop Health / Disease Reports (Live Vision AI) ----------
@app.get("/api/disease/reports", response_model=list[DiseaseReportOut])
def list_disease_reports(db: Session = Depends(get_db)):
    rows = db.scalars(select(DiseaseReport).order_by(desc(DiseaseReport.id)).limit(10))
    return [_serialize_disease_report(r, provider="saved") for r in rows]


@app.post(
    "/api/disease/reports",
    response_model=DiseaseReportOut,
    status_code=status.HTTP_201_CREATED,
)
def create_disease_report(payload: DiseaseReportIn, db: Session = Depends(get_db)):
    safe_name = Path(payload.filename).name[:180] or "crop-image"
    stored_filename, size_bytes, raw_bytes = save_uploaded_image(
        original_filename=safe_name,
        content_type=payload.content_type,
        image_data=payload.image_data,
    )

    profile = db.scalar(select(UserProfile).order_by(desc(UserProfile.updated_at)).limit(1))
    target_location = payload.location or (profile.location if profile else DEFAULT_LOCATION)
    weather = _try_live_weather(location=target_location, lat=payload.lat, lon=payload.lon)

    provider = "storage-only"
    try:
        report_status, summary, notes, provider = analyze_crop_image_live(
            image_bytes=raw_bytes,
            content_type=payload.content_type,
            weather=weather,
        )
    except ExternalServiceError as exc:
        report_status = "awaiting_api_key" if "No live AI API key" in str(exc) else "analysis_unavailable"
        summary = f"Image '{safe_name}' saved ({size_bytes // 1024 or 1} KB)."
        if report_status == "awaiting_api_key":
            notes = [
                "Add GEMINI_API_KEY or OPENAI_API_KEY in backend/.env to enable real AI leaf/disease diagnosis.",
                "Image passed MIME type, magic byte, and size validation.",
                "Confirm suspected issues with a local agricultural officer.",
            ]
        else:
            notes = [
                f"Live vision analysis failed temporarily: {exc}",
                "Image was stored safely and can be reviewed manually.",
            ]

    report = DiseaseReport(
        original_filename=safe_name,
        stored_filename=stored_filename,
        content_type=payload.content_type,
        size_bytes=size_bytes,
        status=report_status,
        summary=summary,
        notes_json=json.dumps(notes),
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return _serialize_disease_report(report, provider=provider)


@app.delete("/api/disease/reports/{report_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_disease_report(report_id: int, db: Session = Depends(get_db)):
    report = db.get(DiseaseReport, report_id)
    if report is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found.")
    stored = report.stored_filename
    db.delete(report)
    db.commit()
    delete_uploaded_image(stored)


# ---------- Marketplace ----------
@app.get("/api/marketplace/products", response_model=list[ProductOut])
def list_products(
    category: str = Query(default="All", max_length=60),
    search: str = Query(default="", max_length=120),
    db: Session = Depends(get_db),
):
    stmt = select(Product).order_by(desc(Product.id))
    if category and category != "All":
        stmt = stmt.where(Product.category == category)
    if search.strip():
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(
            Product.name.ilike(pattern)
            | Product.seller.ilike(pattern)
            | Product.category.ilike(pattern)
        )
    return [_serialize_product(p) for p in db.scalars(stmt)]


@app.post(
    "/api/marketplace/products",
    response_model=ProductOut,
    status_code=status.HTTP_201_CREATED,
)
def create_product(payload: ProductIn, db: Session = Depends(get_db)):
    product = Product(
        name=payload.name.strip(),
        category=payload.cat.strip(),
        price_display=_format_price_inr(payload.price),
        price_value=payload.price,
        seller=payload.seller.strip(),
        tag=payload.tag.strip() or "Listing",
        icon=payload.icon.strip() or "🌿",
        description=payload.description.strip(),
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return _serialize_product(product)


@app.delete("/api/marketplace/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    db.delete(product)
    db.commit()


@app.get("/api/marketplace/enquiries", response_model=list[EnquiryOut])
def list_enquiries(db: Session = Depends(get_db)):
    return list(db.scalars(select(Enquiry).order_by(desc(Enquiry.id))))


@app.post(
    "/api/marketplace/enquiries",
    response_model=EnquiryOut,
    status_code=status.HTTP_201_CREATED,
)
def create_enquiry(payload: EnquiryIn, db: Session = Depends(get_db)):
    product_id = payload.product_id
    if product_id is not None and db.get(Product, product_id) is None:
        product_id = None
    enquiry = Enquiry(
        product_id=product_id,
        product_name=payload.product_name.strip(),
        buyer_name=payload.buyer_name.strip() or "Guest",
        note=payload.note.strip(),
        status="Open",
    )
    db.add(enquiry)
    db.commit()
    db.refresh(enquiry)
    return enquiry


# ---------- Knowledge Hub ----------
@app.get("/api/learn/articles", response_model=list[ArticleSummaryOut])
def list_articles(db: Session = Depends(get_db)):
    rows = db.scalars(select(Article).order_by(desc(Article.featured), Article.id.asc()))
    return [
        ArticleSummaryOut(
            id=a.id,
            title=a.title,
            cat=a.category,
            time=a.read_time,
            emoji=a.emoji,
            summary=a.summary,
            featured=a.featured,
        )
        for a in rows
    ]


@app.get("/api/learn/articles/{article_id}", response_model=ArticleDetailOut)
def get_article(article_id: int, db: Session = Depends(get_db)):
    article = db.get(Article, article_id)
    if article is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found.")
    return ArticleDetailOut(
        id=article.id,
        title=article.title,
        cat=article.category,
        time=article.read_time,
        emoji=article.emoji,
        summary=article.summary,
        featured=article.featured,
        body=article.body,
    )


# ---------- Farmer & Business Workspaces ----------
@app.get("/api/workspace/summary", response_model=WorkspaceSummaryOut)
def workspace_summary(
    kind: str = Query(default="farmer", pattern="^(farmer|business)$"),
    db: Session = Depends(get_db),
):
    tasks = list(
        db.scalars(
            select(FarmTask)
            .where(FarmTask.role_scope == kind)
            .order_by(FarmTask.completed.asc(), FarmTask.id.asc())
        )
    )
    profile = db.scalar(select(UserProfile).order_by(desc(UserProfile.updated_at)).limit(1))
    enquiries_count = db.scalar(select(func.count(Enquiry.id))) or 0
    if kind == "farmer":
        primary_count = db.scalar(select(func.count(SoilRecord.id))) or 0
    else:
        primary_count = db.scalar(select(func.count(Product.id))) or 0

    return WorkspaceSummaryOut(
        kind=kind,
        primary_count=primary_count,
        upcoming_tasks=sum(1 for t in tasks if not t.completed),
        enquiries_count=enquiries_count,
        profile_status="Active" if profile else "Guest",
        tasks=tasks,
    )


@app.get("/api/workspace/tasks", response_model=list[TaskOut])
def list_tasks(
    role_scope: str = Query(default="farmer", pattern="^(farmer|business)$"),
    db: Session = Depends(get_db),
):
    return list(
        db.scalars(
            select(FarmTask)
            .where(FarmTask.role_scope == role_scope)
            .order_by(FarmTask.completed.asc(), FarmTask.id.asc())
        )
    )


@app.post(
    "/api/workspace/tasks",
    response_model=TaskOut,
    status_code=status.HTTP_201_CREATED,
)
def create_task(payload: TaskIn, db: Session = Depends(get_db)):
    task = FarmTask(
        title=payload.title.strip(),
        role_scope=payload.role_scope,
        due_label=payload.due_label.strip() or "This week",
        completed=False,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@app.patch("/api/workspace/tasks/{task_id}", response_model=TaskOut)
def update_task(task_id: int, payload: TaskPatch, db: Session = Depends(get_db)):
    task = db.get(FarmTask, task_id)
    if task is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found.")
    task.completed = payload.completed
    db.commit()
    db.refresh(task)
    return task


# ---------- Admin Overview ----------
@app.get("/api/admin/overview", response_model=AdminOverviewOut)
def admin_overview(db: Session = Depends(get_db)):
    ai = get_ai_status()
    users_count = db.scalar(select(func.count(UserProfile.id))) or 0
    products_count = db.scalar(select(func.count(Product.id))) or 0
    articles_count = db.scalar(select(func.count(Article.id))) or 0
    enquiries_count = db.scalar(select(func.count(Enquiry.id))) or 0
    soil_records_count = db.scalar(select(func.count(SoilRecord.id))) or 0
    crop_plans_count = db.scalar(select(func.count(CropPlan.id))) or 0
    disease_reports_count = db.scalar(select(func.count(DiseaseReport.id))) or 0
    chat_messages_count = db.scalar(select(func.count(ChatMessage.id))) or 0

    modules = [
        AdminModuleOut(name="User management", count=users_count, status="Connected"),
        AdminModuleOut(name="Soil records", count=soil_records_count, status="Connected"),
        AdminModuleOut(name="Crop plans", count=crop_plans_count, status="Connected"),
        AdminModuleOut(name="Disease reports", count=disease_reports_count, status="Connected"),
        AdminModuleOut(name="Marketplace listings", count=products_count, status="Connected"),
        AdminModuleOut(name="Enquiries", count=enquiries_count, status="Connected"),
        AdminModuleOut(name="Knowledge content", count=articles_count, status="Connected"),
        AdminModuleOut(name="Assistant messages", count=chat_messages_count, status="Connected"),
    ]
    return AdminOverviewOut(
        users_count=users_count,
        products_count=products_count,
        articles_count=articles_count,
        enquiries_count=enquiries_count,
        soil_records_count=soil_records_count,
        crop_plans_count=crop_plans_count,
        disease_reports_count=disease_reports_count,
        chat_messages_count=chat_messages_count,
        platform_status="API Online",
        ai_provider=ai["provider"],
        weather_provider="open-meteo",
        modules=modules,
    )
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587

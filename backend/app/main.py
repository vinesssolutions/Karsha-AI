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
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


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


@app.get("/")
def home():
    return {"message": "KARSHA AI Backend Running", "version": "2.0.0"}


@app.get("/api/health")
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    ai = get_ai_status()
    return {
        "status": "healthy",
        "backend": "Python FastAPI",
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

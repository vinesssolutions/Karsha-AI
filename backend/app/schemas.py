from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class SystemStatusOut(BaseModel):
    weather_live: bool
    weather_provider: str
    geocoding_provider: str
    ai_configured: bool
    ai_provider: str
    ai_model: str | None = None
    vision_configured: bool
    database: str


class ProfileIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    role: str = Field(default="Farmer", min_length=1, max_length=80)
    location: str = Field(default="Coimbatore, Tamil Nadu", min_length=1, max_length=160)


class ProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    role: str
    location: str
    updated_at: datetime


class ChatMessageIn(BaseModel):
    text: str = Field(min_length=1, max_length=2000)
    lang: Literal["en", "ta", "hi"] = "en"
    location: str | None = Field(default=None, max_length=160)
    lat: float | None = Field(default=None, ge=-90.0, le=90.0)
    lon: float | None = Field(default=None, ge=-180.0, le=180.0)


class ChatMessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    sender: Literal["user", "bot"]
    text: str
    lang: str
    created_at: datetime


class ChatExchangeOut(BaseModel):
    user_message: ChatMessageOut
    bot_message: ChatMessageOut
    ai_provider: str
    location_used: str | None = None


class WeatherForecastDay(BaseModel):
    day: str
    date: str | None = None
    high: int
    low: int
    cloudy: bool
    condition: str | None = None
    rain_chance_pct: int | None = None


class WeatherOut(BaseModel):
    location: str
    latitude: float | None = None
    longitude: float | None = None
    timezone: str | None = None
    temp_c: int
    feels_like_c: int
    condition: str
    weather_code: int | None = None
    day_label: str
    humidity_pct: int
    wind_kmh: int
    precipitation_mm: float = 0.0
    rain_chance_pct: int
    source: str
    updated_at: str
    forecast: list[WeatherForecastDay]


class SoilAnalyzeIn(BaseModel):
    ph: float = Field(ge=0.0, le=14.0)
    nitrogen: Literal["Low", "Medium", "High"]
    phosphorus: Literal["Low", "Medium", "High"]
    potassium: Literal["Low", "Medium", "High"]
    moisture: Literal["Low", "Adequate", "High"]
    crop: str = Field(default="", max_length=100)
    location: str | None = Field(default=None, max_length=160)
    lat: float | None = Field(default=None, ge=-90.0, le=90.0)
    lon: float | None = Field(default=None, ge=-180.0, le=180.0)


class SoilRecordOut(BaseModel):
    id: int
    ph: float
    ph_percent: float
    nitrogen: str
    phosphorus: str
    potassium: str
    moisture: str
    crop: str
    status: str
    summary: str
    recommendations: list[str]
    created_at: datetime


class CropRecommendIn(BaseModel):
    location: str = Field(min_length=1, max_length=120)
    soil: str = Field(min_length=1, max_length=60)
    season: str = Field(min_length=1, max_length=40)
    water: str = Field(min_length=1, max_length=40)
    lat: float | None = Field(default=None, ge=-90.0, le=90.0)
    lon: float | None = Field(default=None, ge=-180.0, le=180.0)


class CropOptionOut(BaseModel):
    name: str
    emoji: str
    suitability: str
    note: str


class CropPlanOut(BaseModel):
    id: int
    location: str
    soil_type: str
    season: str
    water: str
    recommendations: list[CropOptionOut]
    provider: str = "rule-based"
    created_at: datetime


class DiseaseReportIn(BaseModel):
    filename: str = Field(min_length=1, max_length=180)
    content_type: Literal["image/jpeg", "image/png", "image/webp"]
    image_data: str = Field(min_length=1)
    location: str | None = Field(default=None, max_length=160)
    lat: float | None = Field(default=None, ge=-90.0, le=90.0)
    lon: float | None = Field(default=None, ge=-180.0, le=180.0)


class DiseaseReportOut(BaseModel):
    id: int
    original_filename: str
    content_type: str
    size_bytes: int
    status: str
    summary: str
    notes: list[str]
    provider: str = "storage-only"
    created_at: datetime


class ProductIn(BaseModel):
    name: str = Field(min_length=2, max_length=140)
    cat: str = Field(min_length=2, max_length=60)
    price: int = Field(ge=0, le=10000000)
    seller: str = Field(min_length=2, max_length=120)
    tag: str = Field(default="Listing", max_length=40)
    icon: str = Field(default="🌿", max_length=16)
    description: str = Field(default="", max_length=1000)


class ProductOut(BaseModel):
    id: int
    name: str
    cat: str
    price: str
    price_value: int
    seller: str
    tag: str
    icon: str
    description: str
    created_at: datetime


class EnquiryIn(BaseModel):
    product_id: int | None = None
    product_name: str = Field(min_length=1, max_length=140)
    buyer_name: str = Field(default="Guest", max_length=120)
    note: str = Field(default="", max_length=500)


class EnquiryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int | None
    product_name: str
    buyer_name: str
    note: str
    status: str
    created_at: datetime


class ArticleSummaryOut(BaseModel):
    id: int
    title: str
    cat: str
    time: str
    emoji: str
    summary: str
    featured: bool


class ArticleDetailOut(ArticleSummaryOut):
    body: str


class TaskIn(BaseModel):
    title: str = Field(min_length=2, max_length=180)
    role_scope: Literal["farmer", "business"] = "farmer"
    due_label: str = Field(default="This week", max_length=60)


class TaskPatch(BaseModel):
    completed: bool


class TaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    role_scope: str
    due_label: str
    completed: bool
    created_at: datetime


class WorkspaceSummaryOut(BaseModel):
    kind: Literal["farmer", "business"]
    primary_count: int
    upcoming_tasks: int
    enquiries_count: int
    profile_status: str
    tasks: list[TaskOut]


class AdminModuleOut(BaseModel):
    name: str
    count: int
    status: str


class AdminOverviewOut(BaseModel):
    users_count: int
    products_count: int
    articles_count: int
    enquiries_count: int
    soil_records_count: int
    crop_plans_count: int
    disease_reports_count: int
    chat_messages_count: int
    platform_status: str
    ai_provider: str
    weather_provider: str
    modules: list[AdminModuleOut]

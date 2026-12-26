from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="KARSHA AI",
    description="AI-powered application backend",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

@app.get("/")
def home():
    return {"message": "KARSHA AI Backend Running"}

@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "backend": "Python FastAPI",
        "application": "KARSHA AI"
    }
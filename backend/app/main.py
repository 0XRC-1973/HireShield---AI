import os
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.core.config import settings
from app.database.session import get_db, engine, Base
import app.models  # noqa: F401
from app.api.auth import router as auth_router
from app.api.jobs import router as jobs_router
from app.api.companies import router as companies_router
from app.api.dashboard import router as dashboard_router

Base.metadata.create_all(bind=engine)
os.makedirs("uploads/avatars", exist_ok=True)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Proactive AI Detection for Job Fraud and Scam Recruitment"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(auth_router)
app.include_router(jobs_router)
app.include_router(companies_router)
app.include_router(dashboard_router)

@app.get("/")
def root():
    return {"project": settings.PROJECT_NAME, "version": settings.VERSION, "status": "running"}

@app.get("/api/health")
def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "database": str(e)}
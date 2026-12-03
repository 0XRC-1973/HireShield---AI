from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database.session import get_db
from app.models.job import JobListing
from app.models.detection import FraudScore
from app.models.company import Company
from app.models.user import User

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard & Analytics"])

@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_scans = db.query(func.count(JobListing.id)).scalar() or 0
    high_risk_count = (
        db.query(func.count(FraudScore.id))
        .filter(FraudScore.risk_level.in_(["HIGH", "CRITICAL"]))
        .scalar()
        or 0
    )
    safe_count = (
        db.query(func.count(FraudScore.id))
        .filter(FraudScore.risk_level == "LOW")
        .scalar()
        or 0
    )
    avg_risk = db.query(func.avg(FraudScore.overall_risk_score)).scalar()
    total_companies = db.query(func.count(Company.id)).scalar() or 0
    total_users = db.query(func.count(User.id)).scalar() or 0

    return {
        "total_scans": total_scans,
        "high_risk_frauds": high_risk_count,
        "verified_safe_jobs": safe_count,
        "average_risk_score": round(float(avg_risk), 1) if avg_risk else 0.0,
        "companies_tracked": total_companies,
        "registered_users": total_users,
    }
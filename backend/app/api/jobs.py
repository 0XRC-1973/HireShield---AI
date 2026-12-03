from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database.session import get_db
from app.models.company import Company
from app.models.job import JobListing
from app.models.detection import VerificationResult, FraudScore, Report, ScanLog
from app.schemas.job import JobScanRequest, JobScanResponse, VerificationDetail
from app.services.detection_service import analyze_job_posting

router = APIRouter(prefix="/api/jobs", tags=["Job Fraud Detection"])

@router.post("/scan", response_model=JobScanResponse, status_code=status.HTTP_201_CREATED)
def scan_job(payload: JobScanRequest, db: Session = Depends(get_db)):
    analysis = analyze_job_posting(
        title=payload.title,
        company_name=payload.company_name,
        description=payload.description,
        recruiter_email=payload.recruiter_email,
        job_url=payload.job_url,
        salary_offered=payload.salary_offered,
    )
    verif = analysis["verification"]
    domain = verif["domain"]

    # 1. Upsert Company record
    company = None
    if domain:
        company = db.query(Company).filter(Company.domain == domain).first()
    if not company:
        company = db.query(Company).filter(Company.name.ilike(payload.company_name)).first()

    if not company:
        company = Company(
            name=payload.company_name,
            domain=domain if not verif["is_free_email_provider"] else None,
            website_url=payload.job_url,
            is_verified=(verif["domain_exists"] and verif["ssl_valid"] and not verif["is_free_email_provider"]),
            trust_score=round(100.0 - verif["domain_risk_score"], 2),
        )
        db.add(company)
        db.commit()
        db.refresh(company)

    # 2. Save VerificationResult
    db_verif = VerificationResult(
        company_id=company.id,
        domain_exists=verif["domain_exists"],
        ssl_valid=verif["ssl_valid"],
        mx_records_valid=verif["mx_records_valid"],
        is_free_email_provider=verif["is_free_email_provider"],
        verification_notes=verif["notes"],
    )
    db.add(db_verif)

    # 3. Save JobListing
    job = JobListing(
        company_id=company.id,
        title=payload.title,
        company_name=payload.company_name,
        recruiter_email=payload.recruiter_email,
        job_url=payload.job_url,
        description=payload.description,
        salary_offered=payload.salary_offered,
        location=payload.location,
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    # 4. Save FraudScore
    fraud_score = FraudScore(
        job_id=job.id,
        nlp_scam_probability=analysis["nlp_scam_probability"],
        domain_risk_score=analysis["domain_risk_score"],
        overall_risk_score=analysis["overall_risk_score"],
        risk_level=analysis["risk_level"],
    )
    db.add(fraud_score)

    # 5. Save Report
    report = Report(
        job_id=job.id,
        summary=analysis["summary"],
        red_flags=analysis["red_flags"],
        green_flags=analysis["green_flags"],
        recommendation=analysis["recommendation"],
    )
    db.add(report)

    # 6. Save ScanLog
    scan_log = ScanLog(
        job_id=job.id,
        scan_source=payload.scan_source,
        status="completed",
    )
    db.add(scan_log)
    db.commit()

    return JobScanResponse(
        job_id=job.id,
        title=job.title,
        company_name=job.company_name,
        nlp_scam_probability=analysis["nlp_scam_probability"],
        domain_risk_score=analysis["domain_risk_score"],
        overall_risk_score=analysis["overall_risk_score"],
        risk_level=analysis["risk_level"],
        summary=analysis["summary"],
        red_flags=analysis["red_flags"],
        green_flags=analysis["green_flags"],
        recommendation=analysis["recommendation"],
        verification=VerificationDetail(**verif),
        created_at=job.created_at,
    )


@router.get("/", response_model=List[dict])
def list_scanned_jobs(limit: int = 20, db: Session = Depends(get_db)):
    jobs = db.query(JobListing).order_by(JobListing.created_at.desc()).limit(limit).all()
    results = []
    for j in jobs:
        results.append({
            "job_id": j.id,
            "title": j.title,
            "company_name": j.company_name,
            "location": j.location,
            "overall_risk_score": j.fraud_score.overall_risk_score if j.fraud_score else 0,
            "risk_level": j.fraud_score.risk_level if j.fraud_score else "UNKNOWN",
            "created_at": j.created_at,
        })
    return results


@router.get("/{job_id}")
def get_job_report(job_id: int, db: Session = Depends(get_db)):
    job = db.query(JobListing).filter(JobListing.id == job_id).first()
    if not job or not job.fraud_score or not job.report:
        raise HTTPException(status_code=404, detail="Scan report not found")

    return {
        "job_id": job.id,
        "title": job.title,
        "company_name": job.company_name,
        "recruiter_email": job.recruiter_email,
        "job_url": job.job_url,
        "salary_offered": job.salary_offered,
        "location": job.location,
        "nlp_scam_probability": job.fraud_score.nlp_scam_probability,
        "domain_risk_score": job.fraud_score.domain_risk_score,
        "overall_risk_score": job.fraud_score.overall_risk_score,
        "risk_level": job.fraud_score.risk_level,
        "summary": job.report.summary,
        "red_flags": job.report.red_flags,
        "green_flags": job.report.green_flags,
        "recommendation": job.report.recommendation,
        "created_at": job.created_at,
    }
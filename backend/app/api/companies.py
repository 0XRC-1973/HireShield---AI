from fastapi import APIRouter, Depends  # pyright: ignore[reportMissingImports]
from pydantic import BaseModel
from typing import Optional
from sqlalchemy.orm import Session  # pyright: ignore[reportMissingImports]
from app.database import get_db
from ..services.domain_verifier import verify_domain_details

router = APIRouter(prefix="/api/companies", tags=["Companies"])

class CompanyVerifyRequest(BaseModel):
    company_name: str
    recruiter_email: Optional[str] = ""
    website_url: Optional[str] = ""

@router.post("/verify")
def verify_company(payload: CompanyVerifyRequest, db: Session = Depends(get_db)):
    result = verify_domain_details(
        company_name=payload.company_name,
        recruiter_email=payload.recruiter_email or "",
        website_url=payload.website_url or ""
    )
    return {
        "company_name": payload.company_name,
        "domain": result.get("domain", ""),
        "dns_active": result.get("dns_active", False),
        "ssl_valid": result.get("ssl_valid", False),
        "mx_records": result.get("mx_records", False),
        "is_free_email": result.get("is_free_email", False),
        "trust_score": result.get("trust_score", 50),
        "verdict": result.get("verdict", "VERIFIED"),
        "details": result.get("details", [])
    }
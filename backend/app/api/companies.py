from fastapi import APIRouter
from app.schemas.job import CompanyVerifyRequest
from app.services.verification_service import extract_domain, verify_company_domain

router = APIRouter(prefix="/api/companies", tags=["Company Verification"])

@router.post("/verify")
def verify_company(payload: CompanyVerifyRequest):
    domain, is_free_email = extract_domain(payload.recruiter_email, payload.website_url)
    result = verify_company_domain(domain, is_free_email)
    return {
        "company_name": payload.company_name,
        "trust_score": round(100.0 - result["domain_risk_score"], 2),
        **result,
    }
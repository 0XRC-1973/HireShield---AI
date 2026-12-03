from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class JobScanRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=255)
    company_name: str = Field(..., min_length=2, max_length=255)
    description: str = Field(..., min_length=15)
    recruiter_email: Optional[str] = None
    job_url: Optional[str] = None
    salary_offered: Optional[str] = None
    location: Optional[str] = None
    scan_source: str = "web_app"

class VerificationDetail(BaseModel):
    domain: Optional[str]
    domain_exists: bool
    ssl_valid: bool
    mx_records_valid: bool
    is_free_email_provider: bool
    domain_risk_score: float
    notes: str

class JobScanResponse(BaseModel):
    job_id: int
    title: str
    company_name: str
    nlp_scam_probability: float
    domain_risk_score: float
    overall_risk_score: float
    risk_level: str
    summary: str
    red_flags: List[str]
    green_flags: List[str]
    recommendation: str
    verification: VerificationDetail
    created_at: datetime

class CompanyVerifyRequest(BaseModel):
    company_name: str
    recruiter_email: Optional[str] = None
    website_url: Optional[str] = None
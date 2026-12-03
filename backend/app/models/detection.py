from sqlalchemy import Column, Integer, String, Float, Boolean, Text, JSON, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.session import Base

class VerificationResult(Base):
    __tablename__ = "verification_results"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    domain_exists = Column(Boolean, default=False)
    ssl_valid = Column(Boolean, default=False)
    domain_age_days = Column(Integer, nullable=True)
    is_free_email_provider = Column(Boolean, default=False)
    mx_records_valid = Column(Boolean, default=False)
    verification_notes = Column(Text, nullable=True)
    checked_at = Column(DateTime(timezone=True), server_default=func.now())

    company = relationship("Company", back_populates="verification_results")


class FraudScore(Base):
    __tablename__ = "fraud_scores"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("job_listings.id"), unique=True, nullable=False)
    nlp_scam_probability = Column(Float, default=0.0)
    domain_risk_score = Column(Float, default=0.0)
    overall_risk_score = Column(Float, default=0.0)  # 0 to 100
    risk_level = Column(String(20), nullable=False)   # 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
    calculated_at = Column(DateTime(timezone=True), server_default=func.now())

    job_listing = relationship("JobListing", back_populates="fraud_score")


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("job_listings.id"), unique=True, nullable=False)
    summary = Column(Text, nullable=False)
    red_flags = Column(JSON, default=list)
    green_flags = Column(JSON, default=list)
    recommendation = Column(Text, nullable=False)
    generated_at = Column(DateTime(timezone=True), server_default=func.now())

    job_listing = relationship("JobListing", back_populates="report")


class ScanLog(Base):
    __tablename__ = "scan_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    job_id = Column(Integer, ForeignKey("job_listings.id"), nullable=False)
    scan_source = Column(String(50), default="web_app")  # 'web_app' or 'chrome_extension'
    status = Column(String(30), default="completed")
    scanned_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="scan_logs")
    job_listing = relationship("JobListing", back_populates="scan_logs")
from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.session import Base

class JobListing(Base):
    __tablename__ = "job_listings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=True)
    title = Column(String(255), nullable=False)
    company_name = Column(String(255), nullable=False)
    recruiter_email = Column(String(255), nullable=True)
    job_url = Column(Text, nullable=True)
    description = Column(Text, nullable=False)
    salary_offered = Column(String(120), nullable=True)
    location = Column(String(150), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="job_listings")
    company = relationship("Company", back_populates="job_listings")
    fraud_score = relationship("FraudScore", back_populates="job_listing", uselist=False)
    report = relationship("Report", back_populates="job_listing", uselist=False)
    scan_logs = relationship("ScanLog", back_populates="job_listing")
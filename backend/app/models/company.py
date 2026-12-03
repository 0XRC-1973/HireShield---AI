from sqlalchemy import Column, Integer, String, Text, Boolean, Float, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.session import Base

class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), index=True, nullable=False)
    domain = Column(String(255), unique=True, index=True, nullable=True)
    website_url = Column(Text, nullable=True)
    is_verified = Column(Boolean, default=False)
    trust_score = Column(Float, default=50.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    job_listings = relationship("JobListing", back_populates="company")
    verification_results = relationship("VerificationResult", back_populates="company")
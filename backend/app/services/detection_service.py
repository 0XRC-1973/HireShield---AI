import re
from app.services.ml_classifier import predict_scam_probability
from app.services.verification_service import extract_domain, verify_company_domain

SCAM_RULES = [
    (r"(registration|processing|training|documentation|uniform|gate pass|security)\s*(fee|fees|charge|charges|deposit|money)",
     "Asks candidates to pay upfront registration, security, or processing fees.", 35),
    (r"(whatsapp|telegram)\s*(only|number|me|now|immediately|hr)",
     "Pushes communication exclusively to WhatsApp or Telegram instead of official email/ATS.", 20),
    (r"(no interview|without interview|direct selection|guaranteed job|100% placement)",
     "Promises direct selection or guaranteed placement without a standard interview process.", 25),
    (r"(earn|make)\s*(\$|₹|rs\.?|inr)?\s*\d{4,6}\s*(daily|per day|weekly|per week)",
     "Promises unrealistic daily or weekly earnings for low-skill tasks.", 25),
    (r"(bank account|aadhaar|pan card|otp|cvv|crypto|usdt)",
     "Requests sensitive financial, identity, or cryptocurrency details prematurely.", 30),
]

def analyze_job_posting(
    title: str,
    company_name: str,
    description: str,
    recruiter_email: str | None = None,
    job_url: str | None = None,
    salary_offered: str | None = None
) -> dict:
    full_text = f"{title}. {company_name}. {salary_offered or ''}. {description}"

    # 1. ML NLP Probability (0 - 100)
    ml_prob = predict_scam_probability(full_text)

    # 2. Rule-Based Red Flag Extraction
    red_flags = []
    green_flags = []
    rule_boost = 0.0

    lowered = full_text.lower()
    for pattern, reason, weight in SCAM_RULES:
        if re.search(pattern, lowered):
            red_flags.append(reason)
            rule_boost += weight

    # Combine ML probability + explicit scam triggers
    nlp_score = min(round((ml_prob * 0.65) + rule_boost, 2), 100.0)

    # 3. Company & Domain Verification
    domain, is_free_email, is_job_board = extract_domain(recruiter_email, job_url)
    verification = verify_company_domain(domain, is_free_email, is_job_board)
    domain_risk = verification["domain_risk_score"]

    if verification["is_free_email_provider"]:
        red_flags.append("Recruiter uses a free personal email domain instead of an official company domain.")
    elif verification["domain_exists"] and verification["ssl_valid"] and verification["mx_records_valid"]:
        green_flags.append(f"Official corporate domain ({domain}) verified with active SSL and email MX records.")
    elif not verification["domain_exists"] and domain:
        red_flags.append(f"Listed company domain ({domain}) could not be verified online.")

    if len(description.strip()) > 250 and not red_flags:
        green_flags.append("Detailed, structured job description with standard role expectations.")

    # 4. Weighted Overall Risk Score (60% NLP/ML + 40% Domain Verification)
    overall_risk = round((nlp_score * 0.60) + (domain_risk * 0.40), 2)
    overall_risk = min(max(overall_risk, 0.0), 100.0)

    if overall_risk >= 75:
        risk_level = "CRITICAL"
        summary = f"High likelihood of recruitment fraud detected for '{title}' at {company_name}."
        recommendation = "DO NOT apply, pay any fee, or share personal/bank documents with this recruiter."
    elif overall_risk >= 50:
        risk_level = "HIGH"
        summary = f"Multiple suspicious indicators found in '{title}' at {company_name}."
        recommendation = "Exercise extreme caution. Independently verify the job on the company's official career portal."
    elif overall_risk >= 25:
        risk_level = "MEDIUM"
        summary = f"Some unverified details detected for '{title}' at {company_name}."
        recommendation = "Verify the recruiter's LinkedIn profile and official company email before sharing personal documents."
    else:
        risk_level = "LOW"
        summary = f"Job posting '{title}' at {company_name} appears legitimate based on NLP and domain checks."
        recommendation = "Safe to proceed with standard application practices."

    if not green_flags:
        green_flags.append("No verified positive trust signals found.")

    return {
        "nlp_scam_probability": nlp_score,
        "domain_risk_score": domain_risk,
        "overall_risk_score": overall_risk,
        "risk_level": risk_level,
        "summary": summary,
        "red_flags": red_flags,
        "green_flags": green_flags,
        "recommendation": recommendation,
        "verification": verification
    }
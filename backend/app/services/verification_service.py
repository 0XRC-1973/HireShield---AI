import socket
import ssl
from urllib.parse import urlparse
import dns.resolver

FREE_EMAIL_DOMAINS = {
    "gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "icloud.com",
    "rediffmail.com", "protonmail.com", "zoho.com", "aol.com", "yandex.com", "mail.com"
}

JOB_BOARD_DOMAINS = {
    "linkedin.com", "naukri.com", "indeed.com", "glassdoor.com", "glassdoor.co.in",
    "internshala.com", "foundit.in", "shine.com", "wellfound.com", "unstop.com"
}

def extract_domain(recruiter_email: str | None, job_url: str | None) -> tuple[str | None, bool, bool]:
    """Returns (domain, is_free_email_provider, is_job_board_url)"""
    if recruiter_email and "@" in recruiter_email:
        email_domain = recruiter_email.split("@")[-1].strip().lower()
        if email_domain in FREE_EMAIL_DOMAINS:
            return email_domain, True, False
        return email_domain, False, False

    if job_url:
        parsed = urlparse(job_url if job_url.startswith("http") else f"https://{job_url}")
        host = (parsed.hostname or "").replace("www.", "").lower()
        if host:
            if any(host == jb or host.endswith(f".{jb}") for jb in JOB_BOARD_DOMAINS):
                return host, False, True
            return host, False, False

    return None, False, False


def verify_company_domain(domain: str | None, is_free_email: bool, is_job_board: bool = False) -> dict:
    if not domain:
        return {
            "domain": None,
            "domain_exists": False,
            "ssl_valid": False,
            "mx_records_valid": False,
            "is_free_email_provider": is_free_email,
            "domain_risk_score": 45.0,
            "notes": "No direct company domain or official recruiter email provided for verification."
        }

    if is_job_board:
        return {
            "domain": domain,
            "domain_exists": True,
            "ssl_valid": True,
            "mx_records_valid": True,
            "is_free_email_provider": False,
            "domain_risk_score": 30.0,
            "notes": f"Hosted on third-party job portal ({domain}); company's independent domain was not verified."
        }

    if is_free_email and domain in FREE_EMAIL_DOMAINS:
        return {
            "domain": domain,
            "domain_exists": True,
            "ssl_valid": True,
            "mx_records_valid": True,
            "is_free_email_provider": True,
            "domain_risk_score": 80.0,
            "notes": f"Recruiter is using a free personal email provider ({domain}) instead of a corporate domain."
        }

    domain_exists = False
    mx_valid = False
    ssl_valid = False
    notes = []

    try:
        dns.resolver.resolve(domain, "A", lifetime=3.0)
        domain_exists = True
    except Exception:
        notes.append(f"Domain '{domain}' does not resolve to an active web server.")

    try:
        dns.resolver.resolve(domain, "MX", lifetime=3.0)
        mx_valid = True
    except Exception:
        notes.append("No valid MX mail records found for this domain.")

    if domain_exists:
        try:
            ctx = ssl.create_default_context()
            with socket.create_connection((domain, 443), timeout=3.0) as sock:
                with ctx.wrap_socket(sock, server_hostname=domain):
                    ssl_valid = True
        except Exception:
            notes.append("SSL/HTTPS certificate could not be verified.")

    risk = 0.0
    if is_free_email:
        risk += 45.0
    if not domain_exists:
        risk += 45.0
    if not mx_valid:
        risk += 20.0
    if not ssl_valid:
        risk += 15.0

    risk = min(risk, 100.0)
    if not notes:
        notes.append(f"Verified active corporate domain '{domain}' with valid SSL and MX records.")

    return {
        "domain": domain,
        "domain_exists": domain_exists,
        "ssl_valid": ssl_valid,
        "mx_records_valid": mx_valid,
        "is_free_email_provider": is_free_email,
        "domain_risk_score": round(risk, 2),
        "notes": " ".join(notes)
    }
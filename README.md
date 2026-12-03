# HireShield AI — Proactive Job Fraud & Scam Recruitment Detection

HireShield AI is an end-to-end full-stack and AI-powered platform that protects candidates from fraudulent job postings and fake recruiters before they apply.

## Architecture & Tech Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS (Glassmorphism V57 UI + User Profile & Avatar Upload)
- **Backend:** Python 3.12, FastAPI, SQLAlchemy ORM, JWT Authentication
- **Database:** PostgreSQL 16 (7 relational tables: `users`, `companies`, `job_listings`, `verification_results`, `fraud_scores`, `reports`, `scan_logs`)
- **AI / ML & Verification Engine:** Scikit-learn (TF-IDF + Logistic Regression), Rule-Based Scam Heuristics, Live DNS (`A` & `MX`) & SSL Certificate Inspector
- **Browser Extension:** Chrome Manifest V3 Live Job Portal Scanner (LinkedIn, Naukri, Indeed, etc.)
- **Containerization:** Docker & Docker Compose

## Local Setup & Run
1. **Backend:**
   ```powershell
   cd backend
   .\venv\Scripts\Activate.ps1
   uvicorn app.main:app --reload
#                                                     🛡️ HireShield AI

### Proactive AI-Powered Job Fraud & Scam Recruitment Detection Platform

[![React](https://img.shields.io/badge/Frontend-React_19_%2B_TypeScript-06B6D4?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI_%2B_Python_3.12-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL_16-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Scikit-Learn](https://img.shields.io/badge/AI%2FML-Scikit--Learn_NLP-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)
[![Chrome Extension](https://img.shields.io/badge/Extension-Manifest_V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/)
[![Docker](https://img.shields.io/badge/Deploy-Docker_Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

> **Protect job seekers before they apply** — combining NLP scam classification, heuristic fraud rules, live DNS/SSL corporate domain verification, and a 1-click Chrome Browser Guard.

---

## ✨ Overview

**HireShield AI** is a full-stack cybersecurity and recruitment intelligence platform engineered to detect fake job postings, advance-fee recruitment scams, and impersonated recruiters in real time.

Whether a candidate pastes a suspicious recruiter message into the **V57 Glassmorphism Web Command Center** or browses live listings on **LinkedIn, Naukri, or Indeed** using the **Chrome Extension**, HireShield AI computes a transparent **0–100 Fraud Risk Score**, highlights specific **Red & Green Flags**, and audits the recruiter's corporate domain (`DNS A`, `MX` mail records, and `SSL/HTTPS` validity).

---

## 📸 Product Showcase & UI Gallery

### 1. V57 Glassmorphism Threat Intelligence Dashboard
Real-time fraud telemetry, total scanned postings, blocked high/critical scams, average risk index, and live detection stream.

![HireShield AI V57 Dashboard](docs/screenshots/dashboard-v57.png)

### 2. AI Job Fraud Scanner & Explainable Risk Report
Combines TF-IDF + Logistic Regression NLP scoring with regex scam heuristics and live domain verification to generate an actionable breakdown.

![HireShield AI Job Scanner](docs/screenshots/job-scanner.png)

### 3. Identity Shield Profile & Avatar Management
Authenticated candidate/analyst profile with persistent PostgreSQL storage, custom headline/bio, and live avatar photo upload.

![HireShield AI User Profile](docs/screenshots/profile-page.png)

### 4. Chrome Extension — V57 Live Browser Guard (Manifest V3)
Automatically extracts job titles, company names, recruiter emails, and job descriptions directly from active browser tabs for instant 1-click scanning.

![HireShield AI Chrome Extension](docs/screenshots/chrome-extension.png)

---

## 🏗️ System Architecture

```text
+-----------------------------+      +----------------------------------+
|   React 19 + Tailwind CSS   |      |    Chrome Extension (Manifest V3) |
|  (V57 Glassmorphism Web UI) |      |    (LinkedIn / Portal Extractor)  |
+--------------+--------------+      +----------------+-----------------+
               |              REST / JSON             |
               +------------------+-------------------+
                                  v
               +--------------------------------------+
               |        FastAPI Backend (Python)       |
               |  - JWT Auth & Multipart Avatar Upload |
               |  - NLP Scam Classifier (TF-IDF + LR)  |
               |  - Rule-Based Fraud Heuristics Engine |
               |  - Live DNS (A/MX) & SSL Inspector    |
               +------------------+-------------------+
                                  | SQLAlchemy ORM
                                  v
               +--------------------------------------+
               |           PostgreSQL 16 DB            |
               |  users - companies - job_listings     |
               |  verification_results - fraud_scores  |
               |  reports - scan_logs                  |
               +--------------------------------------+
```

---

## 🚀 Key Features

- **Dual-Layer AI & Heuristic Detection:** Evaluates job descriptions using a trained **Scikit-learn (TF-IDF + Logistic Regression)** pipeline paired with weighted regex detectors for registration fees, WhatsApp/Telegram-only interviews, unrealistic daily/weekly payouts, and premature KYC/bank requests.
- **Live Corporate Domain & Email Audit:** Automatically flags free webmail providers (`@gmail.com`, `@yahoo.com`, etc.), differentiates third-party job boards (`linkedin.com`, `naukri.com`, `indeed.com`), and verifies corporate domains via **DNS `A` records, `MX` mail records, and TLS/SSL handshakes**.
- **Explainable AI Reports:** Generates severity tiers (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), itemized **Red Flags**, **Trust Signals**, and clear candidate recommendations.
- **Glassmorphism V57 UI & Profile System:** Modern dark-mode frosted glass dashboard with JWT authentication (`Candidate` & `Admin` roles), scan history inspection, and profile photo uploads.
- **1-Click Chrome Extension:** Manifest V3 popup extension that scrapes active job pages and runs instant fraud checks without leaving the portal.

---

## 🗄️ Relational Database Schema (PostgreSQL)

HireShield AI persists every scan and audit trail across **7 normalized relational tables**:

| Table | Purpose |
| :--- | :--- |
| `users` | Stores candidate/admin accounts, JWT credentials, headlines, bios, and avatar URLs |
| `companies` | Tracks company profiles, verified corporate domains, and aggregate trust scores |
| `job_listings` | Stores scanned job titles, descriptions, recruiter emails, salaries, and full URLs |
| `verification_results` | Logs DNS active status, SSL validity, MX records, and free-email flags |
| `fraud_scores` | Stores NLP scam probability, domain risk score, overall 0–100 score, and risk tier |
| `reports` | Persists human-readable summaries, JSON red/green flag arrays, and recommendations |
| `scan_logs` | Maintains an audit trail of scan sources (`web_app` vs `chrome_extension`) |

---

## 🔌 Core API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new Candidate or Admin user |
| `POST` | `/api/auth/login` | Authenticate user and issue JWT Bearer token |
| `GET` | `/api/auth/me` | Retrieve current authenticated user profile |
| `PUT` | `/api/auth/profile` | Update user full name, headline, and bio |
| `POST` | `/api/auth/profile/avatar` | Upload and attach a profile avatar image |
| `POST` | `/api/jobs/scan` | Run full NLP + Domain fraud analysis and persist report |
| `GET` | `/api/jobs/` | Fetch recent job fraud scan history |
| `GET` | `/api/jobs/{job_id}` | Retrieve detailed explainable report for a specific scan |
| `POST` | `/api/companies/verify` | Standalone corporate domain, DNS, MX, and SSL verification |
| `GET` | `/api/dashboard/stats` | Fetch aggregated V57 telemetry KPIs |

---

## 🛠️ Local Setup & Installation

### Prerequisites
- **Python 3.12+**
- **Node.js 20+ & npm**
- **PostgreSQL 16** (with a database named `hireshield_db`)

### 1. Clone Repository
```bash
git clone [https://github.com/rimish1108/HireShield.git](https://github.com/rimish1108/HireShield.git)
cd HireShield
```

### 2. Backend Setup (FastAPI)
```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```
> Backend runs at `http://127.0.0.1:8000` | Interactive Swagger Docs at `http://127.0.0.1:8000/docs`

### 3. Frontend Setup (React + Vite + Tailwind)
```bash
cd frontend
npm install
npm run dev
```
> Frontend runs at `http://localhost:5173`

### 4. Chrome Extension Setup
1. Open Google Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked** and select the `chrome-extension/` directory
4. Pin **HireShield AI** and click it on any LinkedIn or job portal page to scan

### 5. Docker Compose (Optional)
```bash
docker-compose up --build
```

---

## 👨‍💻 Author

**Rimish Chandra Srivastava**
- B.Tech in Computer Science & Engineering
- GitHub: [@rimish1108](https://github.com/rimish1108)
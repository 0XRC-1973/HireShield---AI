<div align="center">

# 🛡️ HireShield AI
### Proactive AI-Powered Job Fraud & Scam Recruitment Detection Platform

[![React](https://img.shields.io/badge/Frontend-React_19_%2B_TypeScript-06B6D4?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI_%2B_Python_3.12-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL_16-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Scikit-Learn](https://img.shields.io/badge/AI%2FML-Scikit--Learn_NLP-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)
[![Chrome Extension](https://img.shields.io/badge/Extension-Manifest_V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/)
[![Docker](https://img.shields.io/badge/Deploy-Docker_Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

*Protect job seekers before they apply — combining NLP scam classification, heuristic fraud rules, live DNS/SSL corporate domain verification, and a 1-click Chrome Browser Guard.*

---

</div>

## ✨ Overview

**HireShield AI** is a full-stack cybersecurity and recruitment intelligence suite engineered to detect fake job postings, advance-fee recruitment scams, and impersonated recruiters in real time.

Whether a candidate pastes a suspicious recruiter message into the **V57 Glassmorphism Web Command Center** or browses live listings on **LinkedIn, Naukri, or Indeed** using the **Chrome Extension**, HireShield AI computes a transparent **0–100 Fraud Risk Score**, highlights specific **Red & Green Flags**, and audits the recruiter's corporate domain (`DNS A`, `MX` mail records, and `SSL/HTTPS` validity).

---

## 📸 Product Showcase & UI Gallery

### 1. V57 Glassmorphism Threat Intelligence Dashboard
> Real-time fraud telemetry, total scanned postings, blocked high/critical scams, average risk index, and live detection stream.

![HireShield AI V57 Dashboard](docs/screenshots/dashboard-v57.png)

---

### 2. AI Job Fraud Scanner & Explainable Risk Report
> Combines TF-IDF + Logistic Regression NLP scoring with regex scam heuristics and live domain verification to generate an actionable breakdown.

![HireShield AI Job Scanner](docs/screenshots/job-scanner.png)

---

### 3. Identity Shield Profile & Avatar Management
> Authenticated candidate/analyst profile with persistent PostgreSQL storage, custom headline/bio, and live avatar photo upload.

![HireShield AI User Profile](docs/screenshots/profile-page.png)

---

### 4. Chrome Extension — V57 Live Browser Guard (Manifest V3)
> Automatically extracts job titles, company names, recruiter emails, and job descriptions directly from active browser tabs for instant 1-click scanning.

<div align="center">
  <img src="docs/screenshots/chrome-extension.png" alt="HireShield AI Chrome Extension" width="420" />
</div>

---

## 🏗️ System Architecture

```text
┌─────────────────────────────┐      ┌──────────────────────────────────┐
│   React 19 + Tailwind CSS   │      │    Chrome Extension (Manifest V3) │
│  (V57 Glassmorphism Web UI) │      │    (LinkedIn / Portal Extractor)  │
└──────────────┬──────────────┘      └────────────────┬─────────────────┘
               │              REST / JSON             │
               └──────────────────┬───────────────────┘
                                  ▼
               ┌──────────────────────────────────────┐
               │        FastAPI Backend (Python)       │
               │  • JWT Auth & Multipart Avatar Upload │
               │  • NLP Scam Classifier (TF-IDF + LR)  │
               │  • Rule-Based Fraud Heuristics Engine │
               │  • Live DNS (A/MX) & SSL Inspector    │
               └──────────────────┬───────────────────┘
                                  │ SQLAlchemy ORM
                                  ▼
               ┌──────────────────────────────────────┐
               │           PostgreSQL 16 DB            │
               │  users • companies • job_listings     │
               │  verification_results • fraud_scores  │
               │  reports • scan_logs                  │
               └──────────────────────────────────────┘
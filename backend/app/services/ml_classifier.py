import os
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

MODEL_PATH = os.path.join("ml_models", "scam_detector.joblib")

TRAINING_DATA = [
    # Fraudulent / Scam Job Postings (Label = 1)
    ("Urgent hiring! Pay registration fee of Rs 1500 for laptop and ID card processing. Guaranteed job.", 1),
    ("Work from home data entry job earn 50000 weekly. No interview required. Contact on WhatsApp immediately.", 1),
    ("Pay refundable security deposit of 2500 INR before offer letter release. Immediate joining.", 1),
    ("Send your Aadhaar card, PAN card, and bank account details on Telegram to confirm selection.", 1),
    ("Earn $500 per day typing from home. Zero experience needed. Pay training kit fee now.", 1),
    ("Direct selection without interview! Pay documentation and verification charges Rs 999.", 1),
    ("Part time mobile typing job earn 3000 daily. Message HR on WhatsApp number now limited slots.", 1),
    ("Congratulations you are shortlisted! Deposit refundable caution money to schedule final HR round.", 1),
    ("Easy copy paste work from home. Weekly payout guaranteed. Small registration fee applicable.", 1),
    ("Urgent requirement for back office executive. Pay gate pass and uniform fee before joining.", 1),
    ("Get direct offer letter in MNC without interview. Consultancy processing fee 2000 rupees.", 1),
    ("Crypto investment and task completion job. Deposit 1000 to unlock high commission tasks.", 1),

    # Legitimate Job Postings (Label = 0)
    ("We are hiring a Software Engineer with 2+ years of experience in Python, FastAPI, and PostgreSQL. Apply via our careers portal.", 0),
    ("Full Stack Developer role requiring React, TypeScript, and Node.js. Two technical rounds and one managerial interview.", 0),
    ("Data Analyst internship at our Bengaluru office. Proficiency in SQL, Python, and PowerBI required. Stipend 25000 per month.", 0),
    ("Looking for a DevOps Engineer experienced in Docker, Kubernetes, AWS, and CI/CD pipelines. Competitive CTC and health insurance.", 0),
    ("Backend Developer position. Strong understanding of REST APIs, database indexing, and Git workflows. Apply with your updated resume.", 0),
    ("Frontend React Developer needed to build responsive web dashboards. Experience with Tailwind CSS and state management preferred.", 0),
    ("Product Manager role leading cross-functional engineering and design teams. 4+ years SaaS product experience required.", 0),
    ("Machine Learning Engineer to develop NLP pipelines using PyTorch and Hugging Face Transformers. Research background is a plus.", 0),
    ("QA Automation Engineer proficient in Selenium, Playwright, and pytest. Hybrid work model in Noida Sector 62.", 0),
    ("Junior Python Developer opening for fresh graduates. Selection process includes online coding assessment and technical interview.", 0),
    ("Cloud Solutions Architect with AWS certification. Responsible for designing scalable microservices architecture.", 0),
    ("UI/UX Designer with strong Figma portfolio. Collaborate with product teams to design intuitive user workflows.", 0),
]

def train_and_save_model() -> Pipeline:
    os.makedirs("ml_models", exist_ok=True)
    texts = [item[0] for item in TRAINING_DATA]
    labels = [item[1] for item in TRAINING_DATA]

    pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 2), stop_words="english", max_features=3000)),
        ("clf", LogisticRegression(C=2.0, random_state=42))
    ])
    pipeline.fit(texts, labels)
    joblib.dump(pipeline, MODEL_PATH)
    return pipeline


def get_classifier() -> Pipeline:
    if os.path.exists(MODEL_PATH):
        return joblib.load(MODEL_PATH)
    return train_and_save_model()


def predict_scam_probability(text: str) -> float:
    model = get_classifier()
    prob = model.predict_proba([text])[0][1]
    return round(float(prob) * 100, 2)
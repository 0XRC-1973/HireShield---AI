const API_URL = "https://hireshield-api-qolb.onrender.com/api/jobs/scan";

const FREE_EMAILS = new Set([
  "gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "live.com",
  "aol.com", "icloud.com", "protonmail.com", "rediffmail.com", "ymail.com"
]);

const SCAM_RULES = [
  { regex: /(registration|security|training|processing|laptop|kit|refundable)\s*(fee|fees|deposit|amount|charges?)/i, weight: 38, label: "Upfront fee or refundable deposit demanded" },
  { regex: /(whatsapp|telegram)\s*(me|us|on|at|number|\+?\d{8,})/i, weight: 25, label: "Off-platform WhatsApp/Telegram hiring redirect" },
  { regex: /(100%\s*job\s*guarantee|guaranteed\s*(job|placement|selection)|no\s*interview\s*required|direct\s*joining)/i, weight: 28, label: "Unrealistic '100% guaranteed job / no interview' claim" },
  { regex: /(earn\s*₹?\s*\d{4,}\s*(daily|per\s*day|weekly)|part[\s-]*time\s*data\s*entry|typing\s*work\s*from\s*home)/i, weight: 26, label: "High-risk data entry / daily payout lure pattern" },
  { regex: /(urgent\s*hiring|limited\s*slots|apply\s*immediately\s*before|pay\s*now)/i, weight: 12, label: "Artificial urgency pressure tactics" },
  { regex: /(crypto|usdt|binance|investment|recharge\s*task|prepaid\s*task)/i, weight: 40, label: "Crypto / prepaid task scam signature detected" }
];

const POSITIVE_RULES = [
  { regex: /(responsibilities|qualifications|requirements|tech\s*stack|b\.?tech|bachelor|experience|git|rest\s*api|python|java|react|sql)/i, weight: -10, label: "Structured technical role requirements & skills present" },
  { regex: /(equal\s*opportunity|about\s*the\s*role|interview\s*process|technical\s*round|benefits|health\s*insurance)/i, weight: -8, label: "Standard corporate hiring process indicators found" }
];

document.addEventListener("DOMContentLoaded", async () => {
  const titleInput = document.getElementById("jobTitle");
  const companyInput = document.getElementById("companyName");
  const emailInput = document.getElementById("recruiterEmail");
  const descInput = document.getElementById("jobDesc");
  const scanBtn = document.getElementById("scanBtn");

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.id && tab.url && !tab.url.startsWith("chrome://")) {
      const [{ result }] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const pickText = (selectors) => {
            for (const sel of selectors) {
              const el = document.querySelector(sel);
              if (el && el.innerText && el.innerText.trim().length > 1) {
                return el.innerText.trim();
              }
            }
            return "";
          };

          const title = pickText([
            ".job-details-jobs-unified-top-card__job-title h1",
            ".job-details-jobs-unified-top-card__job-title",
            ".jobs-unified-top-card__job-title",
            ".t-24.job-details-jobs-unified-top-card__job-title",
            "h1"
          ]) || document.title.split("|")[0].trim();

          const company = pickText([
            ".job-details-jobs-unified-top-card__company-name a",
            ".job-details-jobs-unified-top-card__company-name",
            ".jobs-unified-top-card__company-name a",
            ".jobs-unified-top-card__company-name",
            ".jd-header-comp-name",
            "[data-company-name]"
          ]);

          const descEl = document.querySelector(
            "#job-details, .jobs-description__content, .jobs-box__html-content, .job-desc"
          );

          let rawDesc = descEl ? descEl.innerText : "";
          if (!rawDesc) {
            const full = document.body.innerText || "";
            const aboutIdx = full.indexOf("About the job");
            rawDesc = aboutIdx !== -1 ? full.slice(aboutIdx + 13) : full;
          }

          const cleanedText = rawDesc
            .replace(/^About the job\s*/i, "")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 2200);

          const emailMatch = cleanedText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);

          return {
            title,
            company,
            email: emailMatch ? emailMatch[0] : "",
            description: cleanedText
          };
        }
      });

      if (result) {
        if (result.title) titleInput.value = result.title;
        if (result.company) companyInput.value = result.company;
        if (result.email) emailInput.value = result.email;
        if (result.description) descInput.value = result.description;
      }
    }
  } catch (e) {}

  scanBtn.addEventListener("click", async () => {
    const jobTitle = titleInput.value.trim() || "Untitled Role";
    const companyName = companyInput.value.trim() || "Unknown Company";
    const recruiterEmail = emailInput.value.trim().toLowerCase();
    const jobDescription = descInput.value.trim();

    scanBtn.disabled = true;
    scanBtn.textContent = "Analyzing Job & Domain Signals...";

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);

      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          job_title: jobTitle,
          company_name: companyName,
          recruiter_email: recruiterEmail,
          job_description: jobDescription
        })
      });
      clearTimeout(timer);

      if (!res.ok) throw new Error("Backend offline");
      const data = await res.json();
      renderResult({
        score: Number(data.risk_score ?? 20),
        level: data.risk_level || (data.risk_score >= 65 ? "HIGH RISK" : data.risk_score >= 35 ? "MEDIUM RISK" : "LOW RISK"),
        summary: data.summary || `Completed AI threat scan for '${jobTitle}' at ${companyName}.`,
        flags: Array.isArray(data.red_flags) && data.red_flags.length ? data.red_flags : ["Verified against NLP scam classifier."],
        action: data.recommendation || "Always verify the job posting on the company's official careers portal."
      });
    } catch {
      const localAnalysis = await runGenuineLocalAnalysis(jobTitle, companyName, recruiterEmail, jobDescription);
      renderResult(localAnalysis);
    } finally {
      scanBtn.disabled = false;
      scanBtn.textContent = "Scan Current Job Listing";
    }
  });
});

async function runGenuineLocalAnalysis(title, company, email, desc) {
  const fullText = `${title} ${company} ${desc}`;
  let score = 24;
  const flags = [];

  if (!company || company === "Unknown Company") {
    score += 12;
    flags.push("⚠️ Company name could not be auto-verified from listing");
  }

  for (const rule of SCAM_RULES) {
    if (rule.regex.test(fullText)) {
      score += rule.weight;
      flags.push(`⚠️ ${rule.label}`);
    }
  }

  for (const pos of POSITIVE_RULES) {
    if (pos.regex.test(fullText)) {
      score += pos.weight;
      flags.push(`✅ ${pos.label}`);
    }
  }

  if (desc.length < 120) {
    score += 18;
    flags.push("⚠️ Very short or vague job description lacking role specifics");
  }

  if (email && email.includes("@")) {
    const domain = email.split("@")[1];
    if (FREE_EMAILS.has(domain)) {
      score += 30;
      flags.push(`🚨 Free public email (${domain}) used instead of corporate domain`);
    } else {
      try {
        const dnsRes = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`);
        const dnsData = await dnsRes.json();
        if (dnsData.Status === 0 && Array.isArray(dnsData.Answer) && dnsData.Answer.length > 0) {
          score -= 12;
          flags.push(`✅ Corporate mail server (MX) verified for ${domain}`);
        } else {
          score += 20;
          flags.push(`⚠️ Recruiter email domain (${domain}) has no valid MX mail records`);
        }
      } catch {}
    }
  } else {
    score += 6;
    flags.push("ℹ️ No official recruiter email detected on listing");
  }

  score = Math.max(5, Math.min(96, score));

  let level = "LOW RISK";
  let summary = `'${title}' at ${company} appears legitimate with standard hiring signals.`;
  let action = "Safe to proceed—still apply directly via the official company portal when possible.";

  if (score >= 65) {
    level = "HIGH RISK";
    summary = `Strong fraud indicators detected for '${title}' at ${company}. Exercise extreme caution.`;
    action = "DO NOT pay any registration/security fee or share OTP/Aadhaar/bank details.";
  } else if (score >= 35) {
    level = "MEDIUM RISK";
    summary = `Some unverified details detected for '${title}' at ${company}.`;
    action = "Verify the recruiter's official company domain and LinkedIn profile before sharing personal documents.";
  }

  return { score, level, summary, flags, action };
}

function renderResult({ score, level, summary, flags, action }) {
  const resultCard = document.getElementById("resultCard");
  const riskBadge = document.getElementById("riskBadge");
  const riskScore = document.getElementById("riskScore");
  const summaryText = document.getElementById("summaryText");
  const flagsList = document.getElementById("flagsList");
  const actionBox = document.getElementById("actionBox");

  resultCard.classList.remove("hidden");
  riskScore.textContent = score;
  riskBadge.textContent = level;
  summaryText.textContent = summary;
  actionBox.textContent = `Action: ${action}`;

  riskBadge.className = "risk-badge";
  riskScore.style.color = score >= 65 ? "#fb7185" : score >= 35 ? "#fbbf24" : "#34d399";
  if (score >= 65) {
    riskBadge.style.background = "rgba(244, 63, 94, 0.15)";
    riskBadge.style.color = "#fb7185";
  } else if (score >= 35) {
    riskBadge.style.background = "rgba(245, 158, 11, 0.15)";
    riskBadge.style.color = "#fbbf24";
  } else {
    riskBadge.style.background = "rgba(16, 185, 129, 0.15)";
    riskBadge.style.color = "#34d399";
  }

  flagsList.innerHTML = "";
  flags.forEach((f) => {
    const li = document.createElement("li");
    li.textContent = f;
    flagsList.appendChild(li);
  });
}

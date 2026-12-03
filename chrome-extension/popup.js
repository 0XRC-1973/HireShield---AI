const API_URL = "https://hireshield-api-qolb.onrender.com/api/jobs/scan";
let currentTabUrl = "";

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    currentTabUrl = tab.url || "";

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        let rawTitle =
          document.querySelector(".job-details-jobs-unified-top-card__job-title")?.innerText?.trim() ||
          document.querySelector(".jobs-unified-top-card__job-title")?.innerText?.trim() ||
          document.querySelector("h1")?.innerText?.trim() ||
          document.title ||
          "";

        let company =
          document.querySelector(".job-details-jobs-unified-top-card__company-name")?.innerText?.trim() ||
          document.querySelector(".jobs-unified-top-card__company-name")?.innerText?.trim() ||
          "";

        if (rawTitle.includes("|")) {
          const parts = rawTitle.split("|").map((p) => p.trim());
          if (parts.length >= 2) {
            rawTitle = parts[0];
            if (!company && !/linkedin|naukri|indeed|glassdoor/i.test(parts[1])) {
              company = parts[1];
            }
          }
        }

        const descSelectors = [
          "#job-details",
          ".jobs-description__content",
          ".jobs-box__html-content",
          ".job-view-layout",
          "[class*='description']",
          "article",
          "main"
        ];

        let description = "";
        for (const sel of descSelectors) {
          const el = document.querySelector(sel);
          if (el && el.innerText && el.innerText.trim().length > 120) {
            description = el.innerText.replace(/\s+/g, " ").trim();
            break;
          }
        }

        if (!description) {
          description = document.body?.innerText?.replace(/\s+/g, " ").trim() || "";
        }

        const emailMatch = description.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);

        return {
          title: rawTitle.slice(0, 120),
          company: company.slice(0, 100),
          description: description.slice(0, 3500),
          email: emailMatch ? emailMatch[0] : ""
        };
      }
    });

    const extracted = results?.[0]?.result;
    if (extracted) {
      document.getElementById("jobTitle").value = extracted.title;
      document.getElementById("companyName").value = extracted.company;
      document.getElementById("jobDescription").value = extracted.description;
      if (extracted.email) {
        document.getElementById("recruiterEmail").value = extracted.email;
      }
    }
  } catch (err) {
    console.warn("Could not auto-extract tab content:", err);
  }
});

document.getElementById("scanBtn").addEventListener("click", async () => {
  const btn = document.getElementById("scanBtn");
  const title = document.getElementById("jobTitle").value.trim() || "Web Job Listing";
  const companyName = document.getElementById("companyName").value.trim() || "Unknown Company";
  const recruiterEmail = document.getElementById("recruiterEmail").value.trim();
  const description = document.getElementById("jobDescription").value.trim();

  const loading = document.getElementById("loading");
  const errorBox = document.getElementById("errorBox");
  const resultCard = document.getElementById("resultCard");

  errorBox.classList.add("hidden");
  resultCard.classList.add("hidden");

  if (description.length < 15) {
    errorBox.textContent = "Please provide at least 15 characters of job description.";
    errorBox.classList.remove("hidden");
    return;
  }

  btn.disabled = true;
  btn.textContent = "Scanning...";
  loading.classList.remove("hidden");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        title,
        company_name: companyName,
        recruiter_email: recruiterEmail || null,
        job_url: currentTabUrl || null,
        description,
        scan_source: "chrome_extension"
      })
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.detail || `Server error (${response.status})`);
    }

    const data = await response.json();
    const badge = document.getElementById("riskBadge");
    badge.textContent = `${data.risk_level} RISK`;
    badge.className = `risk-badge ${data.risk_level}`;

    document.getElementById("riskScore").textContent = Math.round(data.overall_risk_score);
    document.getElementById("summaryText").textContent = data.summary;
    document.getElementById("recommendationText").textContent = `Action: ${data.recommendation}`;

    const list = document.getElementById("redFlagsList");
    list.innerHTML = "";
    if (data.red_flags.length === 0) {
      const li = document.createElement("li");
      li.textContent = "No major scam patterns detected.";
      list.appendChild(li);
    } else {
      data.red_flags.forEach((flag) => {
        const li = document.createElement("li");
        li.textContent = flag;
        list.appendChild(li);
      });
    }

    resultCard.classList.remove("hidden");
  } catch (err) {
    errorBox.textContent =
      err.name === "AbortError"
        ? "Request timed out. Check if Uvicorn backend is running."
        : `Error: ${err.message}`;
    errorBox.classList.remove("hidden");
  } finally {
    loading.classList.add("hidden");
    btn.disabled = false;
    btn.textContent = "Scan Current Job Listing";
  }
});
import React, { useState } from 'react';
import { Building2, ShieldCheck, ShieldAlert, Globe, Mail, Lock, Server, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

const BACKEND_URL = (import.meta.env.VITE_API_URL || 'https://hireshield-api-qolb.onrender.com').replace(/\/$/, '');
const API_BASE = `${BACKEND_URL}/api`;

const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'live.com',
  'aol.com', 'icloud.com', 'protonmail.com', 'proton.me', 'rediffmail.com', 'ymail.com', 'mail.com'
]);

const RISKY_TLDS = new Set(['xyz', 'top', 'club', 'tk', 'ml', 'ga', 'cf', 'gq', 'work', 'click', 'link', 'buzz']);

const KNOWN_BRAND_DOMAINS: Record<string, string[]> = {
  'tata consultancy services': ['tcs.com'],
  'tcs': ['tcs.com'],
  'infosys': ['infosys.com'],
  'wipro': ['wipro.com'],
  'hcl': ['hcltech.com', 'hcl.com'],
  'hcl technologies': ['hcltech.com'],
  'accenture': ['accenture.com'],
  'cognizant': ['cognizant.com'],
  'capgemini': ['capgemini.com'],
  'google': ['google.com'],
  'microsoft': ['microsoft.com'],
  'amazon': ['amazon.com', 'amazon.in'],
};

interface VerifyResult {
  company_name: string;
  domain: string;
  dns_active: boolean;
  ssl_valid: boolean;
  mx_records: boolean;
  is_free_email: boolean;
  trust_score: number;
  verdict: string;
  details: string[];
}

async function checkLiveHttps(domain: string): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    await fetch(`https://${domain}`, {
      mode: 'no-cors',
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timer);
    return true;
  } catch {
    return false;
  }
}

async function performGenuineDomainAudit(companyName: string, email: string, url: string): Promise<VerifyResult> {
  const cleanCompany = companyName.trim();
  const companyLower = cleanCompany.toLowerCase();
  const cleanUrl = url.trim().toLowerCase();
  const cleanEmail = email.trim().toLowerCase();

  let websiteDomain = '';
  if (cleanUrl) {
    websiteDomain = cleanUrl.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0].split('?')[0];
  }

  let emailDomain = '';
  if (cleanEmail.includes('@')) {
    emailDomain = cleanEmail.split('@')[1].replace(/^www\./, '');
  }

  const isFreeEmail = emailDomain ? FREE_EMAIL_DOMAINS.has(emailDomain) : false;
  const targetDomain = websiteDomain || (!isFreeEmail && emailDomain ? emailDomain : `${companyLower.replace(/[^a-z0-9]/g, '')}.com`);
  const tld = targetDomain.split('.').pop() || '';
  const isRiskyTld = RISKY_TLDS.has(tld);

  // 1. Live DNS A-Record Lookup
  let dnsActive = false;
  let resolvedIps: string[] = [];
  try {
    const aRes = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(targetDomain)}&type=A`);
    const aData = await aRes.json();
    if (aData.Status === 0 && Array.isArray(aData.Answer)) {
      resolvedIps = aData.Answer.filter((r: any) => r.type === 1).map((r: any) => r.data);
      dnsActive = aData.Answer.length > 0;
    }
  } catch {}

  // 2. Live DNS MX-Record Lookup
  let mxRecords = false;
  let mxHosts: string[] = [];
  try {
    const mxRes = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(targetDomain)}&type=MX`);
    const mxData = await mxRes.json();
    if (mxData.Status === 0 && Array.isArray(mxData.Answer)) {
      mxHosts = mxData.Answer.map((r: any) => String(r.data || '').split(' ').pop()?.replace(/\.$/, '') || '').filter(Boolean);
      mxRecords = mxHosts.length > 0;
    }
  } catch {}

  // 3. Real HTTPS Reachability Check
  const sslValid = dnsActive ? await checkLiveHttps(targetDomain) : false;

  // 4. Company Name <-> Domain Alignment & Spoofing Check
  const stopWords = new Set(['pvt', 'ltd', 'private', 'limited', 'inc', 'corp', 'corporation', 'llc', 'llp', 'technologies', 'solutions', 'services', 'india', 'global', 'group', 'the', 'and', 'of']);
  const companyTokens = companyLower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !stopWords.has(t));

  const domainBase = targetDomain.split('.')[0];
  const acronym = companyTokens.map((t) => t[0]).join('');
  const knownMatches = KNOWN_BRAND_DOMAINS[companyLower] || [];

  const brandMatchesDomain =
    knownMatches.includes(targetDomain) ||
    companyTokens.some((tok) => domainBase.includes(tok) || tok.includes(domainBase)) ||
    (acronym.length >= 2 && domainBase === acronym);

  const emailMatchesWebsite = !emailDomain || !websiteDomain || isFreeEmail || emailDomain === websiteDomain || emailDomain.endsWith(`.${websiteDomain}`);

  // 5. Granular Forensic Scoring (0 - 100)
  let score = 15;
  const details: string[] = [];

  if (dnsActive) {
    score += 22;
    details.push(
      resolvedIps.length > 0
        ? `DNS A-record active for ${targetDomain} (Resolved IP: ${resolvedIps[0]}).`
        : `DNS record active for ${targetDomain}.`
    );
  } else {
    score -= 10;
    details.push(`CRITICAL: No active DNS records found for ${targetDomain}. Domain does not exist or is inactive.`);
  }

  if (sslValid) {
    score += 20;
    details.push(`Live HTTPS/TLS handshake succeeded on https://${targetDomain}.`);
  } else if (dnsActive) {
    score -= 8;
    details.push(`WARNING: Domain resolves in DNS, but HTTPS endpoint https://${targetDomain} is unreachable or lacks valid SSL.`);
  }

  if (mxRecords) {
    score += 18;
    const primaryMx = mxHosts[0] || '';
    const provider = primaryMx.includes('google')
      ? 'Google Workspace'
      : primaryMx.includes('outlook') || primaryMx.includes('protection.outlook')
      ? 'Microsoft 365'
      : primaryMx.includes('zoho')
      ? 'Zoho Mail'
      : primaryMx || 'Custom Corporate Mail';
    details.push(`Mail server verified via MX records (${provider}).`);
  } else {
    score -= 12;
    details.push(`WARNING: No corporate MX mail exchange records found for ${targetDomain}.`);
  }

  if (brandMatchesDomain) {
    score += 15;
    details.push(`Brand alignment confirmed: "${cleanCompany}" matches domain "${targetDomain}".`);
  } else {
    score -= 22;
    details.push(`MISMATCH: Company name "${cleanCompany}" does not match domain "${targetDomain}" (possible brand spoofing or unrelated domain).`);
  }

  if (isFreeEmail) {
    score -= 35;
    details.push(`HIGH RISK: Recruiter uses a free public email (${emailDomain}) instead of an official company domain.`);
  } else if (emailDomain) {
    if (emailMatchesWebsite) {
      score += 6;
      details.push(`Recruiter email (${cleanEmail}) aligns with corporate domain.`);
    } else {
      score -= 25;
      details.push(`DOMAIN MISMATCH: Email domain (${emailDomain}) differs from official website (${websiteDomain}).`);
    }
  } else {
    details.push(`Note: No recruiter email provided—trust score reflects domain infrastructure only.`);
  }

  if (isRiskyTld) {
    score -= 18;
    details.push(`SUSPICIOUS TLD: ".${tld}" is frequently associated with disposable or fraudulent recruitment sites.`);
  }

  score = Math.max(4, Math.min(96, score));

  const verdict =
    score >= 75 && !isFreeEmail && brandMatchesDomain
      ? 'VERIFIED CORPORATE'
      : score >= 45
      ? 'MODERATE / UNVERIFIED'
      : 'HIGH FRAUD RISK';

  return {
    company_name: cleanCompany,
    domain: targetDomain,
    dns_active: dnsActive,
    ssl_valid: sslValid,
    mx_records: mxRecords,
    is_free_email: isFreeEmail,
    trust_score: score,
    verdict,
    details,
  };
}

export function CompanyVerifier() {
  const [companyName, setCompanyName] = useState('');
  const [recruiterEmail, setRecruiterEmail] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VerifyResult | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const auditResult = await performGenuineDomainAudit(companyName, recruiterEmail, websiteUrl);
      setResult(auditResult);

      // Optional non-blocking sync to backend logs if online
      fetch(`${API_BASE}/companies/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company_name: companyName.trim(),
          recruiter_email: recruiterEmail.trim(),
          website_url: websiteUrl.trim(),
        }),
      }).catch(() => {});
    } catch (err: any) {
      setError(err.message || 'Unable to complete domain audit.');
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = !result
    ? 'text-slate-400'
    : result.trust_score >= 75
    ? 'text-emerald-400'
    : result.trust_score >= 45
    ? 'text-amber-400'
    : 'text-rose-400';

  const badgeStyle = !result
    ? ''
    : result.trust_score >= 75
    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
    : result.trust_score >= 45
    ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
    : 'bg-rose-500/10 border-rose-500/30 text-rose-400';

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Company & Recruiter Domain Verifier</h2>
            <p className="text-xs text-slate-400">Live DNS A/MX Resolution, HTTPS Handshake & Brand Spoofing Audit</p>
          </div>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Company Name *</label>
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Tata Consultancy Services"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Recruiter Email</label>
              <input
                type="email"
                value={recruiterEmail}
                onChange={(e) => setRecruiterEmail(e.target.value)}
                placeholder="talent@tcs.com"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Official Website URL</label>
              <input
                type="text"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://www.tcs.com"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 transition disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Running Live DNS & HTTPS Audit...' : 'Verify Domain & DNS Records'}
          </button>
        </form>

        {error && (
          <div className="mt-5 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-rose-300 text-sm">
            <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {result && (
        <div className="mt-6 bg-slate-900/70 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-xl border ${badgeStyle}`}>
                {result.trust_score >= 75 ? <ShieldCheck className="w-7 h-7" /> : <ShieldAlert className="w-7 h-7" />}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg font-bold text-white">{result.company_name}</h3>
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badgeStyle}`}>
                    {result.verdict}
                  </span>
                </div>
                <p className="text-xs text-cyan-400 font-mono mt-0.5">{result.domain}</p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <div className="text-xs uppercase tracking-wider text-slate-400">Domain Trust Score</div>
              <div className={`text-3xl font-extrabold ${scoreColor}`}>
                {result.trust_score}<span className="text-base text-slate-500">/100</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                <Globe className="w-3.5 h-3.5 text-cyan-400" /> DNS Record
              </div>
              <div className={`text-sm font-semibold ${result.dns_active ? 'text-emerald-400' : 'text-rose-400'}`}>
                {result.dns_active ? 'Active (A-Record)' : 'Not Found'}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                <Lock className="w-3.5 h-3.5 text-cyan-400" /> Live HTTPS
              </div>
              <div className={`text-sm font-semibold ${result.ssl_valid ? 'text-emerald-400' : 'text-rose-400'}`}>
                {result.ssl_valid ? 'Reachable SSL' : 'Unreachable / None'}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                <Server className="w-3.5 h-3.5 text-cyan-400" /> MX Mail Server
              </div>
              <div className={`text-sm font-semibold ${result.mx_records ? 'text-emerald-400' : 'text-rose-400'}`}>
                {result.mx_records ? 'Verified MX' : 'Missing MX'}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                <Mail className="w-3.5 h-3.5 text-cyan-400" /> Email Type
              </div>
              <div className={`text-sm font-semibold ${!result.is_free_email ? 'text-emerald-400' : 'text-rose-400'}`}>
                {result.is_free_email ? 'Free Webmail' : 'Corporate Domain'}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Forensic Audit Breakdown</div>
            {result.details.map((item, idx) => {
              const isBad = item.startsWith('CRITICAL') || item.startsWith('HIGH RISK') || item.startsWith('MISMATCH') || item.startsWith('DOMAIN MISMATCH') || item.startsWith('SUSPICIOUS');
              const isWarn = item.startsWith('WARNING') || item.startsWith('Note');
              return (
                <div
                  key={idx}
                  className={`text-sm px-3.5 py-2.5 rounded-lg border flex items-start gap-2.5 ${
                    isBad
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                      : isWarn
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                      : 'bg-slate-950/50 border-slate-800/70 text-slate-300'
                  }`}
                >
                  {isBad ? (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  ) : isWarn ? (
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  )}
                  <span>{item}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default CompanyVerifier;

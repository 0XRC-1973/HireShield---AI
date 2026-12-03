import React, { useState } from 'react';
import { Building2, CheckCircle2, XCircle, Loader2, Shield } from 'lucide-react';
import { verifyCompanyAPI } from '../services/api';

export const CompanyVerifier: React.FC = () => {
  const [companyName, setCompanyName] = useState('');
  const [recruiterEmail, setRecruiterEmail] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await verifyCompanyAPI({
        company_name: companyName,
        recruiter_email: recruiterEmail || undefined,
        website_url: websiteUrl || undefined,
      });
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
          <Building2 className="h-5 w-5 text-cyan-400" />
          Company & Recruiter Domain Verifier
        </h2>
        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Company Name *</label>
            <input
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Tata Consultancy Services"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Recruiter Email</label>
              <input
                type="email"
                value={recruiterEmail}
                onChange={(e) => setRecruiterEmail(e.target.value)}
                placeholder="talent@tcs.com"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Official Website URL</label>
              <input
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://www.tcs.com"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400 transition"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
            Verify Domain & DNS Records
          </button>
        </form>
      </div>

      {result && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-white">{result.company_name}</h3>
              <p className="text-xs text-slate-400">Inspected Domain: {result.domain || 'None'}</p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-extrabold text-cyan-400">{result.trust_score}%</span>
              <p className="text-xs text-slate-400">Domain Trust Score</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <p className="text-slate-400">DNS Active</p>
              <p className="mt-1 font-bold flex items-center gap-1 text-slate-200">
                {result.domain_exists ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <XCircle className="h-4 w-4 text-rose-400" />}
                {result.domain_exists ? 'Active' : 'Missing'}
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <p className="text-slate-400">SSL / HTTPS</p>
              <p className="mt-1 font-bold flex items-center gap-1 text-slate-200">
                {result.ssl_valid ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <XCircle className="h-4 w-4 text-rose-400" />}
                {result.ssl_valid ? 'Verified' : 'Invalid'}
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <p className="text-slate-400">MX Mail</p>
              <p className="mt-1 font-bold flex items-center gap-1 text-slate-200">
                {result.mx_records_valid ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <XCircle className="h-4 w-4 text-rose-400" />}
                {result.mx_records_valid ? 'Valid' : 'None'}
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <p className="text-slate-400">Email Type</p>
              <p className={`mt-1 font-bold ${result.is_free_email_provider ? 'text-rose-400' : 'text-emerald-400'}`}>
                {result.is_free_email_provider ? 'Free Webmail' : 'Corporate'}
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs text-slate-300 bg-slate-950 p-3 rounded-lg border border-slate-800">
            {result.notes}
          </p>
        </div>
      )}
    </div>
  );
};
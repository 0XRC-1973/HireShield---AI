import React, { useState } from 'react';
import { ShieldCheck, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { scanJobAPI } from '../services/api';
import type { JobScanResponse } from '../types';
import { ReportCard } from './ReportCard';

export const JobScanner: React.FC = () => {
  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [recruiterEmail, setRecruiterEmail] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [salaryOffered, setSalaryOffered] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState<JobScanResponse | null>(null);

  const fillScamSample = () => {
    setTitle('Work From Home Data Entry Executive');
    setCompanyName('Apex Global Hiring');
    setRecruiterEmail('hr.recruit.india2026@gmail.com');
    setJobUrl('');
    setSalaryOffered('₹45,000 / week');
    setLocation('Remote');
    setDescription(
      'Urgent requirement! Earn Rs 45000 weekly doing simple copy-paste work from mobile. Direct selection without interview. Pay refundable registration & laptop security deposit of Rs 1500. Contact HR on WhatsApp immediately.'
    );
  };

  const fillLegitSample = () => {
    setTitle('Backend Python & FastAPI Developer');
    setCompanyName('Razorpay');
    setRecruiterEmail('careers@razorpay.com');
    setJobUrl('https://razorpay.com/jobs');
    setSalaryOffered('₹18,00,000 - ₹24,00,000 PA');
    setLocation('Bengaluru, India');
    setDescription(
      'We are looking for a Backend Engineer with 2+ years of hands-on experience in Python, FastAPI, PostgreSQL, and distributed microservices. Selection involves an online coding assessment followed by two technical interviews and a hiring manager discussion.'
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await scanJobAPI({
        title,
        company_name: companyName,
        description,
        recruiter_email: recruiterEmail || undefined,
        job_url: jobUrl || undefined,
        salary_offered: salaryOffered || undefined,
        location: location || undefined,
      });
      setReport(data);
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to analyze job posting. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left Form */}
      <div className="lg:col-span-5">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-cyan-400" />
              Scan Job Posting
            </h2>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={fillScamSample}
                className="rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-[11px] font-medium text-rose-300 hover:bg-rose-500/20"
              >
                Test Scam
              </button>
              <button
                type="button"
                onClick={fillLegitSample}
                className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/20"
              >
                Test Safe
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Job Title *</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Software Engineer / Data Entry"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Company Name *</label>
                <input
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Infosys / Acme Corp"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Recruiter Email</label>
                <input
                  type="email"
                  value={recruiterEmail}
                  onChange={(e) => setRecruiterEmail(e.target.value)}
                  placeholder="hr@company.com"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Job / Company URL</label>
                <input
                  value={jobUrl}
                  onChange={(e) => setJobUrl(e.target.value)}
                  placeholder="https://company.com/careers"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Salary / Stipend</label>
                <input
                  value={salaryOffered}
                  onChange={(e) => setSalaryOffered(e.target.value)}
                  placeholder="e.g. ₹12 LPA or ₹40k/week"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Job Description / Message *</label>
              <textarea
                required
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Paste the complete job description, LinkedIn post, or WhatsApp/email recruiter message here..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-60 transition"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Running NLP & Domain Audit...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyze Fraud Risk
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Right Report Output */}
      <div className="lg:col-span-7">
        {report ? (
          <ReportCard report={report} />
        ) : (
          <div className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-8 text-center">
            <ShieldCheck className="h-12 w-12 text-slate-700 mb-3" />
            <h3 className="text-base font-semibold text-slate-300">Ready to Inspect Job Postings</h3>
            <p className="mt-1 max-w-md text-xs text-slate-500">
              Paste any job description or recruiter message on the left—or click <strong className="text-slate-300">Test Scam</strong> / <strong className="text-slate-300">Test Safe</strong> to see HireShield AI's real-time NLP & DNS verification report.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
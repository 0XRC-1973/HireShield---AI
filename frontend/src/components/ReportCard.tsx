import React from 'react';
import { AlertTriangle, CheckCircle2, ShieldX, Globe, Lock, MailCheck, Info } from 'lucide-react';
import type { JobScanResponse } from '../types';

interface ReportCardProps {
  report: JobScanResponse;
}

export const ReportCard: React.FC<ReportCardProps> = ({ report }) => {
  const levelStyles: Record<string, { badge: string; border: string; bar: string; text: string }> = {
    CRITICAL: {
      badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      border: 'border-rose-500/40',
      bar: 'bg-rose-500',
      text: 'text-rose-400',
    },
    HIGH: {
      badge: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
      border: 'border-orange-500/40',
      bar: 'bg-orange-500',
      text: 'text-orange-400',
    },
    MEDIUM: {
      badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      border: 'border-amber-500/40',
      bar: 'bg-amber-400',
      text: 'text-amber-300',
    },
    LOW: {
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      border: 'border-emerald-500/40',
      bar: 'bg-emerald-500',
      text: 'text-emerald-400',
    },
  };

  const style = levelStyles[report.risk_level] || levelStyles.MEDIUM;

  return (
    <div className={`rounded-2xl border ${style.border} bg-slate-900/80 p-6 shadow-xl`}>
      {/* Header & Score */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <span className={`rounded-full border px-3 py-0.5 text-xs font-bold tracking-wider ${style.badge}`}>
              {report.risk_level} RISK
            </span>
            <span className="text-xs text-slate-400">Report #{report.job_id}</span>
          </div>
          <h3 className="mt-2 text-xl font-bold text-white">{report.title}</h3>
          <p className="text-sm text-slate-400">{report.company_name}</p>
        </div>

        <div className="text-right">
          <div className={`text-4xl font-extrabold ${style.text}`}>
            {report.overall_risk_score}
            <span className="text-base font-normal text-slate-500">/100</span>
          </div>
          <p className="text-xs text-slate-400">Overall Fraud Risk Score</p>
        </div>
      </div>

      {/* Sub-score Breakdown */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
          <div className="flex justify-between text-xs text-slate-400 mb-1.5">
            <span>NLP Scam Pattern Score</span>
            <span className="font-semibold text-slate-200">{report.nlp_scam_probability}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full ${style.bar}`}
              style={{ width: `${Math.min(report.nlp_scam_probability, 100)}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
          <div className="flex justify-between text-xs text-slate-400 mb-1.5">
            <span>Domain & Recruiter Risk</span>
            <span className="font-semibold text-slate-200">{report.domain_risk_score}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full ${style.bar}`}
              style={{ width: `${Math.min(report.domain_risk_score, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Summary & Actionable Recommendation */}
      <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/80 p-4">
        <p className="text-sm font-medium text-slate-200">{report.summary}</p>
        <div className="mt-2.5 flex items-start gap-2 text-xs text-cyan-300">
          <Info className="h-4 w-4 shrink-0 mt-0.5" />
          <span><strong>Action:</strong> {report.recommendation}</span>
        </div>
      </div>

      {/* Red Flags & Green Flags */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-rose-500/20 bg-rose-950/10 p-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-rose-400 mb-3">
            <ShieldX className="h-4 w-4" />
            Detected Red Flags ({report.red_flags.length})
          </h4>
          {report.red_flags.length === 0 ? (
            <p className="text-xs text-slate-400">No major scam patterns triggered.</p>
          ) : (
            <ul className="space-y-2">
              {report.red_flags.map((flag, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400 mt-0.5" />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/10 p-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-emerald-400 mb-3">
            <CheckCircle2 className="h-4 w-4" />
            Trust & Verification Signals
          </h4>
          <ul className="space-y-2">
            {report.green_flags.map((flag, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400 mt-0.5" />
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Technical Domain Audit Badges */}
      {report.verification && (
        <div className="mt-5 border-t border-slate-800 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
            Live Technical Domain Audit {report.verification.domain ? `(${report.verification.domain})` : ''}
          </p>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${report.verification.domain_exists ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
              <Globe className="h-3.5 w-3.5" />
              DNS Active: {report.verification.domain_exists ? 'Yes' : 'No'}
            </span>
            <span className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${report.verification.ssl_valid ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-amber-500/30 bg-amber-500/10 text-amber-300'}`}>
              <Lock className="h-3.5 w-3.5" />
              SSL Valid: {report.verification.ssl_valid ? 'Yes' : 'No'}
            </span>
            <span className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${report.verification.mx_records_valid ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-amber-500/30 bg-amber-500/10 text-amber-300'}`}>
              <MailCheck className="h-3.5 w-3.5" />
              MX Mail Records: {report.verification.mx_records_valid ? 'Valid' : 'Missing'}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400">{report.verification.notes}</p>
        </div>
      )}
    </div>
  );
};
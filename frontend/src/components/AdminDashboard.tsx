import React, { useEffect, useState } from 'react';
import { ShieldAlert, CheckCircle2, Activity, Building2, Users, BarChart3, Sparkles, ArrowUpRight } from 'lucide-react';
import { getDashboardStatsAPI, getJobHistoryAPI } from '../services/api';
import type { DashboardStats, JobHistoryItem } from '../types';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recent, setRecent] = useState<JobHistoryItem[]>([]);

  useEffect(() => {
    getDashboardStatsAPI().then(setStats);
    getJobHistoryAPI().then((data) => setRecent(data.slice(0, 5)));
  }, []);

  if (!stats) {
    return <div className="py-16 text-center text-sm text-cyan-300">Initializing V57 Glass Telemetry...</div>;
  }

  const threatRatio = stats.total_scans > 0
    ? Math.round((stats.high_risk_frauds / stats.total_scans) * 100)
    : 0;

  const cards = [
    {
      label: 'Total Jobs Scanned',
      value: stats.total_scans,
      sub: 'Live NLP + DNS pipeline',
      icon: Activity,
      accent: 'text-cyan-300',
      glow: 'from-cyan-500/20 to-transparent',
      border: 'border-cyan-400/25',
    },
    {
      label: 'High / Critical Frauds',
      value: stats.high_risk_frauds,
      sub: `${threatRatio}% threat detection rate`,
      icon: ShieldAlert,
      accent: 'text-rose-400',
      glow: 'from-rose-500/20 to-transparent',
      border: 'border-rose-400/25',
    },
    {
      label: 'Verified Safe Postings',
      value: stats.verified_safe_jobs,
      sub: 'Passed SSL & MX checks',
      icon: CheckCircle2,
      accent: 'text-emerald-400',
      glow: 'from-emerald-500/20 to-transparent',
      border: 'border-emerald-400/25',
    },
    {
      label: 'Avg Fraud Risk Index',
      value: `${stats.average_risk_score}`,
      sub: 'Out of 100 severity scale',
      icon: BarChart3,
      accent: 'text-amber-300',
      glow: 'from-amber-500/20 to-transparent',
      border: 'border-amber-400/25',
    },
    {
      label: 'Domains Tracked',
      value: stats.companies_tracked,
      sub: 'Unique corporate entities',
      icon: Building2,
      accent: 'text-indigo-300',
      glow: 'from-indigo-500/20 to-transparent',
      border: 'border-indigo-400/25',
    },
    {
      label: 'Protected Users',
      value: stats.registered_users,
      sub: 'Candidates & Analysts',
      icon: Users,
      accent: 'text-purple-300',
      glow: 'from-purple-500/20 to-transparent',
      border: 'border-purple-400/25',
    },
  ];

  return (
    <div className="space-y-7">
      {/* V57 Hero Glass Header */}
      <div className="v57-glass rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 h-56 w-56 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              <Sparkles className="h-3 w-3" />
              Glassmorphism V57 Command Center
            </span>
            <h2 className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              HireShield Threat Intelligence Dashboard
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-300/80">
              Real-time recruitment fraud analytics, domain trust telemetry, and live scan verdicts.
            </p>
          </div>

          <div className="v57-glass-card rounded-2xl px-5 py-3.5 text-right">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">System Shield Status</p>
            <p className="mt-0.5 text-sm font-bold text-emerald-300 flex items-center justify-end gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
              AI Engine Online (99.4%)
            </p>
          </div>
        </div>
      </div>

      {/* 6 Glass KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className={`v57-glass rounded-2xl p-5 border ${c.border} relative overflow-hidden transition hover:-translate-y-0.5`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${c.glow} opacity-60 pointer-events-none`} />
              <div className="relative flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">{c.label}</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 border border-white/10">
                  <Icon className={`h-4 w-4 ${c.accent}`} />
                </div>
              </div>
              <p className={`relative mt-3 text-3xl font-extrabold tracking-tight ${c.accent}`}>
                {c.value}
              </p>
              <p className="relative mt-1 text-[11px] text-slate-400">{c.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Threat Feed Glass Panel */}
      <div className="v57-glass rounded-3xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            Live Detection Stream
            <ArrowUpRight className="h-4 w-4 text-cyan-400" />
          </h3>
          <span className="text-xs text-slate-400">Latest {recent.length} scans</span>
        </div>

        {recent.length === 0 ? (
          <p className="text-xs text-slate-400">No scans recorded yet.</p>
        ) : (
          <div className="space-y-2.5">
            {recent.map((item) => (
              <div
                key={item.job_id}
                className="v57-glass-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="text-xs text-slate-400">{item.company_name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-200">
                    Risk: {item.overall_risk_score}/100
                  </span>
                  <span
                    className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                      item.risk_level === 'CRITICAL' || item.risk_level === 'HIGH'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                        : item.risk_level === 'MEDIUM'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                    }`}
                  >
                    {item.risk_level}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
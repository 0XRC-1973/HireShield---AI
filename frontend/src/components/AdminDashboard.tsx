import React, { useEffect, useState } from 'react';
import { Shield, AlertTriangle, CheckCircle2, Activity, Building2, Users } from 'lucide-react';

const BACKEND_URL = (import.meta.env.VITE_API_URL || 'https://hireshield-api-qolb.onrender.com').replace(/\/$/, '');
const API_BASE = `${BACKEND_URL}/api`;

export function AdminDashboard() {
  const [stats, setStats] = useState({
    total_scans: 0,
    high_risk_count: 0,
    safe_count: 0,
    avg_risk_score: 0,
    companies_checked: 0,
    total_users: 1,
    recent_scans: [] as any[],
  });

  useEffect(() => {
    fetch(`${API_BASE}/dashboard/stats`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setStats((prev) => ({
            ...prev,
            ...data,
            recent_scans: Array.isArray(data.recent_scans) ? data.recent_scans : [],
          }));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">HireShield Security Overview</h1>
          <p className="text-sm text-slate-400 mt-1">Real-time job fraud detection analytics and domain verification summary</p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          Scanner Active
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>Total Jobs Scanned</span>
            <Shield className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-bold text-white">{stats.total_scans}</div>
          <div className="text-xs text-slate-500 mt-1">NLP & heuristic checks</div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>High Risk Frauds</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-3xl font-bold text-rose-400">{stats.high_risk_count}</div>
          <div className="text-xs text-slate-500 mt-1">Flagged scam listings</div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>Verified Safe Listings</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-bold text-emerald-400">{stats.safe_count}</div>
          <div className="text-xs text-slate-500 mt-1">Passed domain & SSL checks</div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>Average Risk Score</span>
            <Activity className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-bold text-amber-400">{stats.avg_risk_score}</div>
          <div className="text-xs text-slate-500 mt-1">Out of 100 risk index</div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>Domains Verified</span>
            <Building2 className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-3xl font-bold text-sky-400">{stats.companies_checked}</div>
          <div className="text-xs text-slate-500 mt-1">Corporate DNS audits</div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>Protected Users</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-bold text-indigo-400">{stats.total_users}</div>
          <div className="text-xs text-slate-500 mt-1">Active accounts</div>
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-sm font-semibold text-white mb-4">Recent Scan Activity</h2>
        {stats.recent_scans.length === 0 ? (
          <p className="text-xs text-slate-400">No scans recorded yet. Run a scan in Job Scanner to see live results here.</p>
        ) : (
          <div className="space-y-2.5">
            {stats.recent_scans.map((item: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800/70 text-sm">
                <div>
                  <div className="font-medium text-slate-200">{item.job_title || 'Job Listing'}</div>
                  <div className="text-xs text-slate-400">{item.company_name || 'Unknown Company'}</div>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${Number(item.risk_score) >= 60 ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                  Risk: {item.risk_score ?? 0}/100
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;

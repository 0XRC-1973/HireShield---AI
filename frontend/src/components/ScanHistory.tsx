import React, { useEffect, useState } from 'react';
import { History, Eye, Loader2 } from 'lucide-react';
import { getJobHistoryAPI, getJobReportAPI } from '../services/api';
import type { JobHistoryItem, JobScanResponse } from '../types';
import { ReportCard } from './ReportCard';

export const ScanHistory: React.FC = () => {
  const [items, setItems] = useState<JobHistoryItem[]>([]);
  const [selectedReport, setSelectedReport] = useState<JobScanResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getJobHistoryAPI()
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  const handleViewReport = async (id: number) => {
    const full = await getJobReportAPI(id);
    setSelectedReport(full);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-cyan-400">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
          <History className="h-5 w-5 text-cyan-400" />
          Recent Job Fraud Scans ({items.length})
        </h2>

        {items.length === 0 ? (
          <p className="text-sm text-slate-400">No scans found yet. Scan a job posting to see history here.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <th className="py-3 px-3">ID</th>
                  <th className="py-3 px-3">Job Title</th>
                  <th className="py-3 px-3">Company</th>
                  <th className="py-3 px-3">Risk Score</th>
                  <th className="py-3 px-3">Verdict</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {items.map((item) => (
                  <tr key={item.job_id} className="hover:bg-slate-800/40">
                    <td className="py-3 px-3 text-slate-400">#{item.job_id}</td>
                    <td className="py-3 px-3 font-medium text-white">{item.title}</td>
                    <td className="py-3 px-3 text-slate-300">{item.company_name}</td>
                    <td className="py-3 px-3 font-bold text-cyan-300">{item.overall_risk_score}/100</td>
                    <td className="py-3 px-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.risk_level === 'CRITICAL' || item.risk_level === 'HIGH'
                            ? 'bg-rose-500/20 text-rose-300'
                            : item.risk_level === 'MEDIUM'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {item.risk_level}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => handleViewReport(item.job_id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1 text-xs text-cyan-300 hover:border-cyan-500"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedReport && <ReportCard report={selectedReport} />}
    </div>
  );
};
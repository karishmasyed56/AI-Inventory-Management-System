import React, { useEffect, useState } from 'react';
import { aiService } from '../../services/api';
import { Activity, ShieldCheck, AlertCircle, CheckCircle2, Package, AlertTriangle } from 'lucide-react';

const HealthScoreWidget = () => {
  const [data, setData] = useState({ score: 0, status: 'Loading...', healthy_count: 0, total_count: 0, low_stock_count: 0 });

  useEffect(() => {
    aiService.getHealthScore()
      .then(res => {
        if (res.data.success) {
          setData(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const score = data.health_percent || data.score || (data.total_count ? Math.round((data.healthy_count / data.total_count) * 100) : 0);

  const getStatus = (val) => {
    if (val >= 85) return 'Excellent';
    if (val >= 70) return 'Good';
    if (val >= 50) return 'Average';
    return 'Critical';
  };

  const currentStatus = data.status && data.status !== 'Loading...' ? data.status : getStatus(score);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Excellent': return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800';
      case 'Good': return 'text-blue-500 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800';
      case 'Average': return 'text-amber-500 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800';
      default: return 'text-rose-500 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800';
    }
  };

  const getProgressColor = (status) => {
    switch (status) {
      case 'Excellent': return 'bg-emerald-500';
      case 'Good': return 'bg-blue-500';
      case 'Average': return 'bg-amber-500';
      default: return 'bg-rose-500';
    }
  };

  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Activity className="w-5 h-5 text-indigo-500" />
          <span className="font-semibold text-sm text-slate-700 dark:text-slate-200">Inventory Health Score</span>
        </div>
        <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${getStatusColor(currentStatus)}`}>
          {currentStatus}
        </span>
      </div>

      <div className="my-3 flex items-baseline justify-between">
        <div>
          <div className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {score}<span className="text-lg font-medium text-slate-400">%</span>
          </div>
          <div className="text-[11px] text-slate-400 font-medium">Health % = (Healthy / Total) × 100</div>
        </div>
      </div>

      {/* Metrics Breakdown Grid */}
      <div className="grid grid-cols-3 gap-2 my-2 py-2 border-y border-slate-100 dark:border-slate-800 text-center">
        <div className="p-1.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20">
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase">Healthy</div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">{data.healthy_count}</div>
        </div>
        <div className="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/40">
          <div className="text-[10px] text-slate-500 font-bold uppercase">Total SKUs</div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">{data.total_count}</div>
        </div>
        <div className="p-1.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/20">
          <div className="text-[10px] text-amber-600 dark:text-amber-400 font-bold uppercase">Low Stock</div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">{data.low_stock_count || (data.total_count - data.healthy_count)}</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5 mt-1">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${getProgressColor(currentStatus)}`}
          style={{ width: `${Math.min(100, Math.max(5, score))}%` }}
        />
      </div>
    </div>
  );
};

export default HealthScoreWidget;

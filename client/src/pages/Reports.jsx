import React from 'react';
import { FileText, Download, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { reportsAPI } from '../services/api';

const Reports = () => {
  const reportCards = [
    {
      type: 'inventory',
      title: 'Inventory Stock & Product Report',
      description: 'Complete breakdown of all current products, low-stock warnings, SKUs, and pricing from CSV data engine.',
      badge: 'PDF Format',
      color: 'from-blue-600 to-indigo-600'
    },
    {
      type: 'forecast',
      title: 'AI 6-Month Sales Forecast Report',
      description: 'Machine Learning Linear Regression 6-month sales forecast, expected revenue, and growth trend metrics.',
      badge: 'PDF Format',
      color: 'from-indigo-600 to-purple-600'
    },
    {
      type: 'analytics',
      title: 'Category & Revenue Analytics Report',
      description: 'Executive summary of category-wise sales distribution, top selling products, and inventory valuation.',
      badge: 'PDF Format',
      color: 'from-emerald-600 to-teal-600'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">PDF Reports & Exports Hub</h1>
        <p className="text-xs text-slate-500 mt-1 font-medium">
          Generate production-ready PDF reports for audits, executive reviews, and academic demonstrations.
        </p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reportCards.map((r) => (
          <div
            key={r.type}
            className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 bg-gradient-to-tr ${r.color} text-white rounded-2xl shadow-lg`}>
                  <FileText className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200 uppercase">
                  {r.badge}
                </span>
              </div>

              <h3 className="font-bold text-base text-slate-900 leading-snug">{r.title}</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">{r.description}</p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
              <a
                href={reportsAPI.getReportPDFUrl(r.type)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-slate-900 hover:bg-blue-600 text-white font-bold text-xs py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Export PDF Document</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Reports;

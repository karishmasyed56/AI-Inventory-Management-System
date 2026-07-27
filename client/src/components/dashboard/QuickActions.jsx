import React from 'react';
import { Plus, Bot, TrendingUp, Download } from 'lucide-react';

const QuickActions = ({ onAddProduct, onPredictRestock, onForecastSales, onExportReports }) => {
  const actions = [
    { label: 'Add Product', icon: Plus, onClick: onAddProduct, color: 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20' },
    { label: 'Predict Restock', icon: Bot, onClick: onPredictRestock, color: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/20' },
    { label: 'Forecast Sales', icon: TrendingUp, onClick: onForecastSales, color: 'bg-purple-600 hover:bg-purple-700 text-white shadow-purple-500/20' },
    { label: 'Export Reports', icon: Download, onClick: onExportReports, color: 'bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 text-white shadow-slate-900/20' },
  ];

  return (
    <div className="flex flex-wrap items-center gap-3">
      {actions.map((act) => {
        const Icon = act.icon;
        return (
          <button
            key={act.label}
            onClick={act.onClick}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl font-semibold text-xs transition-all duration-200 shadow-md hover:scale-[1.02] active:scale-[0.98] ${act.color}`}
          >
            <Icon className="w-4 h-4" />
            <span>{act.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default QuickActions;

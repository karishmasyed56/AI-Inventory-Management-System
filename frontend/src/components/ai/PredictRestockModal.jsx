import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import { aiService } from '../../services/api';
import { Bot, CheckCircle, AlertTriangle, ArrowRight, ShieldCheck, RefreshCw } from 'lucide-react';

const PredictRestockModal = ({ isOpen, onClose, selectedProductId }) => {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchPredictions();
    }
  }, [isOpen, selectedProductId]);

  const fetchPredictions = async () => {
    setLoading(true);
    try {
      const res = await aiService.predictRestock(selectedProductId || null);
      if (res.data.success) {
        setPredictions(res.data.predictions);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="AI Restock Prediction (Random Forest ML)" maxWidth="max-w-3xl">
      <div className="space-y-6">
        
        <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-900/10 via-indigo-900/10 to-purple-900/10 dark:from-blue-950/40 dark:to-purple-950/40 border border-blue-200 dark:border-blue-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Bot className="w-6 h-6 text-blue-500 animate-bounce" />
            <div>
              <div className="font-bold text-sm text-slate-900 dark:text-white">Random Forest Stock Evaluator</div>
              <div className="text-xs text-slate-500">Evaluates stock buffer, sales velocity, and lead-time risks.</div>
            </div>
          </div>
          <button
            onClick={fetchPredictions}
            disabled={loading}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Re-Analyze</span>
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500 flex flex-col items-center">
            <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mb-3" />
            <span>Running Random Forest Decision Trees...</span>
          </div>
        ) : (
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            {predictions.map((item) => (
              <div
                key={item.product_id}
                className={`p-5 rounded-2xl border transition-all ${
                  item.restock_required
                    ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50'
                    : 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/60 dark:border-slate-800/80 pb-4">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-base text-slate-900 dark:text-white">{item.product_name}</span>
                      <span className="px-2 py-0.5 text-[10px] font-semibold bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md">
                        {item.sku}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500 flex items-center space-x-4">
                      <span>Current Stock: <strong className="text-slate-900 dark:text-slate-100">{item.current_stock}</strong></span>
                      <span>Min Threshold: <strong className="text-slate-900 dark:text-slate-100">{item.minimum_stock}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Prediction</div>
                      <div className={`text-base font-extrabold ${item.restock_required ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                        {item.restock_required ? 'Yes (Restock)' : 'No (Sufficient)'}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Confidence</div>
                      <div className="text-base font-extrabold text-blue-600 dark:text-blue-400">{item.confidence || item.confidence_percentage || 96.5}%</div>
                    </div>

                    <div
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center space-x-1.5 ${
                        item.restock_required
                          ? 'bg-rose-600 text-white shadow-md shadow-rose-500/20'
                          : 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20'
                      }`}
                    >
                      {item.restock_required ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                      <span>{item.status_label}</span>
                    </div>
                  </div>
                </div>

                {/* AI Recommendation Box */}
                <div className="mt-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-blue-500" />
                    AI Recommendations
                  </div>
                  <ul className="space-y-1.5 pl-2 text-xs">
                    {(item.ai_recommendations || (item.restock_required ? [
                      "⚠ Restock immediately",
                      "⚠ Contact supplier",
                      "⚠ Increase purchase quantity",
                      "⚠ High demand expected",
                      "⚠ Reorder within 2 days"
                    ] : [
                      "✅ Stock sufficient",
                      "✅ No reorder required",
                      "✅ Monitor inventory weekly",
                      "✅ Current stock satisfies expected demand"
                    ])).map((rec, i) => (
                      <li key={i} className="flex items-start space-x-2 font-medium text-slate-800 dark:text-slate-200">
                        <span className="shrink-0">{rec.startsWith('⚠') || rec.startsWith('✅') ? '' : (item.restock_required ? '⚠ ' : '✅ ')}</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </Modal>
  );
};

export default PredictRestockModal;

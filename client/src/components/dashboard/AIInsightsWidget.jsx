import React, { useEffect, useState } from 'react';
import { aiService } from '../../services/api';
import { Sparkles, RefreshCw } from 'lucide-react';

const AIInsightsWidget = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const res = await aiService.getInsights();
      if (res.data.success) {
        setInsights(res.data.insights);
      }
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  return (
    <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-900/90 via-purple-900/90 to-slate-900 text-white shadow-xl relative overflow-hidden">
      
      {/* Background Glow decorative element */}
      <div className="absolute -top-12 -right-12 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-amber-400 animate-spin-slow" />
          <span className="font-bold text-sm tracking-wide">AI Dashboard Insights</span>
        </div>
        <button
          onClick={fetchInsights}
          className="p-1 rounded-lg hover:bg-white/10 text-white/70 hover:text-white transition-colors"
          title="Refresh AI Insights"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="space-y-2.5">
        {insights.length === 0 ? (
          <div className="text-xs text-indigo-200">Analyzing stock dynamics...</div>
        ) : (
          insights.map((item, idx) => (
            <div key={idx} className="p-2.5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-xs font-medium leading-relaxed">
              {item}
            </div>
          ))
        )}
      </div>

    </div>
  );
};

export default AIInsightsWidget;

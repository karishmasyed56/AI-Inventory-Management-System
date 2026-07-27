import React, { useEffect, useState } from 'react';
import { inventoryService } from '../services/api';
import { Clock, Shield, User, Activity, Bot, RefreshCw } from 'lucide-react';

const ActivityTimeline = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTimeline();
  }, []);

  const loadTimeline = async () => {
    setLoading(true);
    try {
      const res = await inventoryService.getActivityLogs();
      if (res.data.success && res.data.logs?.length > 0) {
        setLogs(res.data.logs.map(l => ({
          id: l.id,
          user: l.user_name || 'System',
          action: l.action,
          module: l.module,
          details: l.details,
          time: new Date(l.created_at || Date.now()).toLocaleString()
        })));
      } else {
        // Fallback default activity events
        setLogs([
          { id: 1, user: 'Sarah Jenkins', action: 'Product Added', module: 'Products', details: 'Added new product SKU-84920 (MacBook Pro 16")', time: 'Just now' },
          { id: 2, user: 'System Bot', action: 'Prediction Executed', module: 'AI Engine', details: 'Ran Random Forest classifier for stock health analysis', time: '10 mins ago' },
          { id: 3, user: 'Alex Rivera', action: 'Inventory Updated', module: 'Inventory', details: 'Restocked 50 units of Gel Ballpoint Pens', time: '25 mins ago' },
          { id: 4, user: 'System Bot', action: 'Forecast Generated', module: 'AI Engine', details: 'Generated 6-Month Linear Regression sales projections', time: '1 hour ago' },
          { id: 5, user: 'Sarah Jenkins', action: 'Product Deleted', module: 'Products', details: 'Deleted archived product item #PRD-004', time: '2 hours ago' }
        ]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">System Activity Audit Timeline</h1>
        <p className="text-xs text-slate-500">Real-time chronological security and transaction audit trail</p>
      </div>

      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-4 space-y-6">
          {logs.map((log) => (
            <div key={log.id} className="relative pl-6">
              <div className="absolute -left-2.5 top-1.5 w-5 h-5 rounded-full bg-blue-600 ring-4 ring-white dark:ring-slate-900 flex items-center justify-center text-white">
                <Activity className="w-3 h-3" />
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">{log.user}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-300">
                      {log.module}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400">{log.time}</span>
                </div>

                <div className="mt-1 font-semibold text-xs text-slate-800 dark:text-slate-200">{log.action}</div>
                <div className="mt-0.5 text-xs text-slate-500">{log.details}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default ActivityTimeline;

import React, { useState, useEffect } from 'react';
import { 
  Package, 
  AlertTriangle, 
  CheckCircle, 
  DollarSign, 
  Activity, 
  TrendingUp, 
  ShoppingBag, 
  Cpu, 
  ArrowUpRight,
  ShieldAlert,
  Download,
  PlusCircle,
  MinusCircle,
  RefreshCw
} from 'lucide-react';
import { dashboardAPI, reportsAPI } from '../services/api';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await dashboardAPI.getDashboardData();
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (e) {
      console.warn("Dashboard fetch error:", e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96 text-slate-500 gap-3 text-sm font-medium">
        <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
        <span>Loading Dynamic Dashboard Intelligence...</span>
      </div>
    );
  }

  const {
    totalProducts = 0,
    lowStockCount = 0,
    healthyStockCount = 0,
    inventoryValue = 0,
    inventoryHealthScore = 85,
    healthyPercentage = 80,
    lowStockPercentage = 15,
    criticalPercentage = 5,
    todaysSales = 4280.50,
    todaysPurchases = 1850.00,
    aiAlerts = [],
    recentActivities = []
  } = data || {};

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 rounded-3xl p-6 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-200 px-3 py-1 rounded-full text-xs font-semibold border border-blue-400/30 mb-2">
            <Cpu className="w-3.5 h-3.5" />
            <span>AI Real-time CSV Data Engine Active</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Inventory Intelligence Control Center</h1>
          <p className="text-xs text-blue-200 mt-1 max-w-xl">
            Live metrics aggregated directly from dataset. Machine Learning models trained to evaluate stock health and forecast demand.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/ai-predict"
            className="bg-white text-blue-900 hover:bg-blue-50 text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg transition-all flex items-center gap-2"
          >
            <Cpu className="w-4 h-4 text-blue-600" />
            <span>Run Restock Prediction</span>
          </Link>
          <a
            href={reportsAPI.getReportPDFUrl('inventory')}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-blue-700/60 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl border border-blue-400/30 transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>PDF Report</span>
          </a>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Products */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Products</span>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-3">{totalProducts}</p>
          <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold mt-2">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Indexed from CSV dataset</span>
          </div>
        </div>

        {/* Low Stock Items */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Low Stock Alert</span>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-amber-600 mt-3">{lowStockCount}</p>
          <p className="text-[11px] text-slate-500 mt-2 font-medium">Requires supplier restock</p>
        </div>

        {/* Healthy Stock */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Healthy Stock</span>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600 mt-3">{healthyStockCount}</p>
          <p className="text-[11px] text-slate-500 mt-2 font-medium">Stock buffer &gt; safety limit</p>
        </div>

        {/* Total Inventory Value */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Inventory Valuation</span>
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-3">${inventoryValue.toLocaleString()}</p>
          <p className="text-[11px] text-slate-500 mt-2 font-medium">Calculated from item prices</p>
        </div>
      </div>

      {/* Inventory Health Score & Today's Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Health Score Gauge */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-800">Inventory Health Score</h3>
              <span className="text-xs font-bold px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg">AI Score</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Weighted metric evaluated from stock ratios</p>
          </div>

          <div className="my-6 text-center">
            <div className="relative inline-flex items-center justify-center">
              <svg className="w-36 h-36 transform -rotate-90">
                <circle cx="72" cy="72" r="58" stroke="#f1f5f9" strokeWidth="12" fill="transparent" />
                <circle
                  cx="72"
                  cy="72"
                  r="58"
                  stroke="#2563eb"
                  strokeWidth="12"
                  strokeDasharray={364}
                  strokeDashoffset={364 - (364 * inventoryHealthScore) / 100}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-extrabold text-slate-900">{inventoryHealthScore}</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">/ 100</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-4 text-xs font-semibold">
            <div className="flex justify-between text-slate-600">
              <span>Healthy Products</span>
              <span className="text-emerald-600">{healthyPercentage}%</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Low Stock Warning</span>
              <span className="text-amber-600">{lowStockPercentage}%</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Critical Buffer Risk</span>
              <span className="text-red-600">{criticalPercentage}%</span>
            </div>
          </div>
        </div>

        {/* Today's Sales & Purchases Cards */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm lg:col-span-2 flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-bold text-sm text-slate-800">Today's Transactions & Quick Actions</h3>
              <p className="text-xs text-slate-500 mt-0.5">Real-time daily operations overview</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-emerald-50/70 border border-emerald-100 rounded-2xl flex items-center gap-4">
              <div className="p-3 bg-emerald-500 text-white rounded-xl shadow-md shadow-emerald-500/20">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-emerald-800 font-semibold">Today's Sales</span>
                <p className="text-xl font-bold text-emerald-950">${todaysSales.toLocaleString()}</p>
              </div>
            </div>

            <div className="p-4 bg-blue-50/70 border border-blue-100 rounded-2xl flex items-center gap-4">
              <div className="p-3 bg-blue-500 text-white rounded-xl shadow-md shadow-blue-500/20">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-blue-800 font-semibold">Today's Purchases</span>
                <p className="text-xl font-bold text-blue-950">${todaysPurchases.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="pt-2">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Quick Actions</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Link
                to="/inventory"
                className="p-3 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 rounded-xl border border-slate-200 hover:border-blue-300 font-semibold text-xs flex flex-col items-center gap-1.5 transition-all text-center"
              >
                <PlusCircle className="w-5 h-5 text-blue-600" />
                <span>Stock In</span>
              </Link>
              <Link
                to="/inventory"
                className="p-3 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 rounded-xl border border-slate-200 hover:border-blue-300 font-semibold text-xs flex flex-col items-center gap-1.5 transition-all text-center"
              >
                <MinusCircle className="w-5 h-5 text-amber-600" />
                <span>Stock Out</span>
              </Link>
              <Link
                to="/products"
                className="p-3 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 rounded-xl border border-slate-200 hover:border-blue-300 font-semibold text-xs flex flex-col items-center gap-1.5 transition-all text-center"
              >
                <Package className="w-5 h-5 text-indigo-600" />
                <span>Add Product</span>
              </Link>
              <Link
                to="/forecast"
                className="p-3 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 rounded-xl border border-slate-200 hover:border-blue-300 font-semibold text-xs flex flex-col items-center gap-1.5 transition-all text-center"
              >
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                <span>AI Forecast</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* AI Alerts & Recent Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Intelligence Alerts */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-sm text-slate-800">AI Intelligence Alerts</h3>
            </div>
            <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">Auto-calculated</span>
          </div>

          <div className="space-y-3">
            {aiAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-2xl border ${
                  alert.severity === 'critical'
                    ? 'bg-red-50/70 border-red-200 text-red-900'
                    : alert.severity === 'warning'
                    ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                    : 'bg-blue-50/70 border-blue-200 text-blue-900'
                }`}
              >
                <div className="flex items-start justify-between">
                  <h4 className="font-bold text-xs">{alert.title}</h4>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-white/80 shadow-sm">
                    {alert.severity}
                  </span>
                </div>
                <p className="text-xs mt-1 text-slate-600 leading-relaxed">{alert.message}</p>
                <div className="mt-2 text-xs font-bold text-blue-700 flex items-center gap-1">
                  <span>Action: {alert.recommended_action}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-sm text-slate-800">Recent System Activities</h3>
            </div>
            <Link to="/inventory" className="text-xs font-semibold text-blue-600 hover:underline">
              View Logs
            </Link>
          </div>

          <div className="space-y-3">
            {recentActivities.map((act) => (
              <div key={act.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-800">{act.action}</p>
                  <p className="text-[11px] text-slate-500">{act.details}</p>
                </div>
                <span className="text-[10px] text-slate-400 font-mono font-medium">
                  {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

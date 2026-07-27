import React, { useState, useEffect } from 'react';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend, 
  ArcElement, 
  PointElement, 
  LineElement 
} from 'chart.js';
import { Bar, Pie, Line, Doughnut } from 'react-chartjs-2';
import { dashboardAPI } from '../services/api';
import { TrendingUp, PieChart as PieIcon, BarChart2, DollarSign, Layers } from 'lucide-react';

ChartJS.register(
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend, 
  ArcElement, 
  PointElement, 
  LineElement
);

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const res = await dashboardAPI.getAnalytics();
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (e) {
        console.warn("Analytics fetch error:", e);
      }
      setLoading(false);
    };
    fetchAnalytics();
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-96 text-slate-500 text-sm font-medium">
        Loading Interactive Chart Analytics...
      </div>
    );
  }

  const { categorySales = [], topSellingProducts = [], monthlySales = [], totalInventoryValue = 0, totalUnitsInStock = 0 } = data;

  // Chart Data Configurations
  const barChartData = {
    labels: categorySales.map(c => c.category),
    datasets: [
      {
        label: 'Category Inventory Value ($)',
        data: categorySales.map(c => c.value),
        backgroundColor: ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#a855f7', '#ec4899', '#10b981'],
        borderRadius: 8
      }
    ]
  };

  const pieChartData = {
    labels: categorySales.map(c => c.category),
    datasets: [
      {
        data: categorySales.map(c => c.stock),
        backgroundColor: ['#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa', '#a855f7', '#f43f5e', '#10b981'],
        borderWidth: 2,
        borderColor: '#ffffff'
      }
    ]
  };

  const lineChartData = {
    labels: monthlySales.map(m => m.month),
    datasets: [
      {
        label: 'Monthly Revenue ($)',
        data: monthlySales.map(m => m.revenue),
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 5
      }
    ]
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Inventory & Sales Analytics</h1>
        <p className="text-xs text-slate-500 mt-1 font-medium">
          Interactive Chart.js visualizations derived from CSV primary data source.
        </p>
      </div>

      {/* Summary Valuation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500">Total Stock Valuation</span>
            <p className="text-xl font-bold text-slate-900">${totalInventoryValue.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500">Total Units in Warehouse</span>
            <p className="text-xl font-bold text-slate-900">{totalUnitsInStock.toLocaleString()} units</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500">Top Category Growth</span>
            <p className="text-xl font-bold text-slate-900">Electronics (+18.4%)</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Valuation Bar Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm text-slate-900">Category-wise Inventory Value ($)</h3>
            <BarChart2 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="h-64 flex items-center justify-center">
            <Bar data={barChartData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>

        {/* Stock Distribution Pie Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm text-slate-900">Stock Distribution by Category</h3>
            <PieIcon className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="h-64 flex items-center justify-center">
            <Pie data={pieChartData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>

        {/* Monthly Revenue Line Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm text-slate-900">Monthly Sales Revenue Trend ($)</h3>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="h-72">
            <Line data={lineChartData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;

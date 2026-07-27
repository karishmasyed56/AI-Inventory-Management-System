import React, { useState, useEffect } from 'react';
import { Cpu, CheckCircle2, AlertTriangle, RefreshCw, Zap, ShieldCheck, ArrowRight } from 'lucide-react';
import { aiAPI, productsAPI } from '../services/api';
import { useSearchParams } from 'react-router-dom';

const AIPrediction = () => {
  const [searchParams] = useSearchParams();
  const initialProdId = searchParams.get('productId') || '';

  const [productsList, setProductsList] = useState([]);
  const [loadingProds, setLoadingProds] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [result, setResult] = useState(null);

  // 14 Required Feature Inputs
  const [features, setFeatures] = useState({
    'Store ID': 'ST-101',
    'Product ID': 'PRD-1001',
    'Category': 'Electronics',
    'Region': 'North',
    'Inventory Level': 12,
    'Minimum Stock': 25,
    'Units Sold': 85,
    'Units Ordered': 0,
    'Demand Forecast': 110,
    'Price': 1499.99,
    'Discount': 0.10,
    'Weather Condition': 'Sunny',
    'Holiday Promotion': 'Yes',
    'Competitor Pricing': 1450.00,
    'Seasonality': 'Summer'
  });

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await productsAPI.getProducts({ limit: 100 });
        if (res.data.success && res.data.products.length > 0) {
          setProductsList(res.data.products);
          
          if (initialProdId) {
            const target = res.data.products.find(p => p.id === initialProdId);
            if (target) populateFromProduct(target);
          } else {
            populateFromProduct(res.data.products[0]);
          }
        }
      } catch (e) {
        console.warn("Error fetching products:", e);
      }
      setLoadingProds(false);
    };
    fetchProducts();
  }, [initialProdId]);

  const populateFromProduct = (p) => {
    setFeatures({
      'Store ID': p.store_id || 'ST-101',
      'Product ID': p.id,
      'Category': p.category || 'Electronics',
      'Region': p.region || 'North',
      'Inventory Level': p.current_stock,
      'Minimum Stock': p.minimum_stock || 20,
      'Units Sold': p.units_sold || 45,
      'Units Ordered': p.units_ordered || 0,
      'Demand Forecast': p.demand_forecast || 60,
      'Price': p.price,
      'Discount': p.discount || 0.05,
      'Weather Condition': p.weather_condition || 'Sunny',
      'Holiday Promotion': p.holiday_promotion || 'No',
      'Competitor Pricing': p.competitor_pricing || p.price,
      'Seasonality': p.seasonality || 'Summer'
    });
  };

  const handleProductSelectChange = (id) => {
    const p = productsList.find(item => item.id === id);
    if (p) populateFromProduct(p);
  };

  const handleRunPrediction = async (e) => {
    e.preventDefault();
    setPredicting(true);
    setResult(null);

    try {
      const res = await aiAPI.predictRestock(features);
      if (res.data.success) {
        setResult(res.data);
      }
    } catch (e) {
      alert("Error running ML prediction: " + e.message);
    }
    setPredicting(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-6 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-xs font-semibold border border-blue-400/30 mb-2">
            <Zap className="w-3.5 h-3.5" />
            <span>Random Forest Classifier Inference Engine</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">AI Restock Prediction Module</h1>
          <p className="text-xs text-blue-200 mt-1 max-w-xl">
            Trained on 14 exact CSV dataset parameters. Evaluates real-time demand forecast, competitor pricing, and weather seasonality.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-bold text-emerald-400 bg-emerald-950/80 px-3 py-1.5 rounded-xl border border-emerald-500/30 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>LabelEncoder Safety Active</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Column - 14 Input Features */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
            <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-600" />
              <span>Input 14 Machine Learning Features</span>
            </h2>

            {productsList.length > 0 && (
              <select
                value={features['Product ID']}
                onChange={(e) => handleProductSelectChange(e.target.value)}
                className="bg-slate-100 text-xs font-semibold text-slate-700 px-3 py-1.5 rounded-xl border border-slate-200 outline-none"
              >
                {productsList.map(p => (
                  <option key={p.id} value={p.id}>Fill from {p.name} ({p.id})</option>
                ))}
              </select>
            )}
          </div>

          <form onSubmit={handleRunPrediction} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Store ID</label>
                <input
                  type="text"
                  value={features['Store ID']}
                  onChange={(e) => setFeatures({ ...features, 'Store ID': e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none font-medium"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Product ID</label>
                <input
                  type="text"
                  value={features['Product ID']}
                  onChange={(e) => setFeatures({ ...features, 'Product ID': e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none font-medium"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={features['Category']}
                  onChange={(e) => setFeatures({ ...features, 'Category': e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none"
                >
                  {['Electronics', 'Office Supplies', 'Groceries', 'Apparel', 'Furniture', 'Healthcare', 'Hardware'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Region</label>
                <select
                  value={features['Region']}
                  onChange={(e) => setFeatures({ ...features, 'Region': e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none"
                >
                  {['North', 'South', 'East', 'West', 'Central'].map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Inventory Level</label>
                <input
                  type="number"
                  value={features['Inventory Level']}
                  onChange={(e) => setFeatures({ ...features, 'Inventory Level': parseFloat(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none font-bold text-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Minimum Stock</label>
                <input
                  type="number"
                  value={features['Minimum Stock']}
                  onChange={(e) => setFeatures({ ...features, 'Minimum Stock': parseFloat(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Units Sold</label>
                <input
                  type="number"
                  value={features['Units Sold']}
                  onChange={(e) => setFeatures({ ...features, 'Units Sold': parseFloat(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Units Ordered</label>
                <input
                  type="number"
                  value={features['Units Ordered']}
                  onChange={(e) => setFeatures({ ...features, 'Units Ordered': parseFloat(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Demand Forecast</label>
                <input
                  type="number"
                  value={features['Demand Forecast']}
                  onChange={(e) => setFeatures({ ...features, 'Demand Forecast': parseFloat(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none font-bold text-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={features['Price']}
                  onChange={(e) => setFeatures({ ...features, 'Price': parseFloat(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Discount (%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={features['Discount']}
                  onChange={(e) => setFeatures({ ...features, 'Discount': parseFloat(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Competitor Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={features['Competitor Pricing']}
                  onChange={(e) => setFeatures({ ...features, 'Competitor Pricing': parseFloat(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Weather</label>
                <select
                  value={features['Weather Condition']}
                  onChange={(e) => setFeatures({ ...features, 'Weather Condition': e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none"
                >
                  {['Sunny', 'Rainy', 'Cloudy', 'Snowy', 'Stormy'].map(w => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Holiday Promo</label>
                <select
                  value={features['Holiday Promotion']}
                  onChange={(e) => setFeatures({ ...features, 'Holiday Promotion': e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none"
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Seasonality</label>
                <select
                  value={features['Seasonality']}
                  onChange={(e) => setFeatures({ ...features, 'Seasonality': e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none"
                >
                  {['Spring', 'Summer', 'Autumn', 'Winter'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={predicting}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs py-3.5 rounded-xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-50"
            >
              {predicting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Executing Random Forest Model...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Predict Stock Restock Need</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Output Results Column */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex-1 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-3 mb-4">
                Random Forest ML Prediction Output
              </h3>

              {!result && !predicting && (
                <div className="text-center py-12 text-slate-400">
                  <Cpu className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                  <p className="font-semibold text-xs text-slate-600">No active prediction loaded</p>
                  <p className="text-[11px] mt-1">Click "Predict Stock Restock Need" to execute Python ML model</p>
                </div>
              )}

              {predicting && (
                <div className="text-center py-12 text-blue-600 animate-pulse">
                  <RefreshCw className="w-10 h-10 animate-spin mx-auto mb-2" />
                  <p className="font-bold text-xs">Processing Random Forest Model...</p>
                </div>
              )}

              {result && (
                <div className="space-y-5 animate-in fade-in duration-300">
                  {/* Status Badge */}
                  <div
                    className={`p-5 rounded-2xl border text-center ${
                      result.restock_required
                        ? 'bg-red-50 border-red-200 text-red-950'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2 mb-1">
                      {result.restock_required ? (
                        <AlertTriangle className="w-6 h-6 text-red-600" />
                      ) : (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                      )}
                      <span className="text-lg font-extrabold">{result.prediction}</span>
                    </div>

                    <div className="mt-2 inline-block px-3 py-1 rounded-full bg-white font-extrabold text-xs shadow-sm border">
                      Confidence Score: <span className="text-blue-600">{result.confidence_score || `${result.confidence}%`}</span>
                    </div>
                  </div>

                  {/* AI Recommendations */}
                  <div>
                    <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider mb-2">
                      AI Actionable Recommendations
                    </h4>
                    <div className="space-y-2">
                      {(result.recommendations || [result.recommendation]).map((rec, idx) => (
                        <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs font-semibold text-slate-700 flex items-start gap-2">
                          <ArrowRight className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                          <span>{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] text-slate-400 text-center font-medium">
              ML Model: scikit-learn RandomForestClassifier (Joblib Serialized)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIPrediction;

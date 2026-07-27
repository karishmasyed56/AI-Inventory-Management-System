import React, { useState, useEffect } from 'react';
import { Boxes, PlusCircle, MinusCircle, History, AlertTriangle, ArrowDownRight, ArrowUpRight, Search } from 'lucide-react';
import { productsAPI, inventoryAPI } from '../services/api';

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(10);
  const [reason, setReason] = useState('Supplier Stock Restock');
  const [movementType, setMovementType] = useState('STOCK_IN');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, logRes] = await Promise.all([
        productsAPI.getProducts({ limit: 100 }),
        inventoryAPI.getLogs()
      ]);

      if (prodRes.data.success) {
        setProducts(prodRes.data.products || []);
        if (prodRes.data.products.length > 0 && !selectedProductId) {
          setSelectedProductId(prodRes.data.products[0].id);
        }
      }
      if (logRes.data.success) {
        setLogs(logRes.data.logs || []);
      }
    } catch (e) {
      console.warn("Inventory fetch error:", e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStockAction = async (e) => {
    e.preventDefault();
    if (!selectedProductId || quantity <= 0) return;

    try {
      if (movementType === 'STOCK_IN') {
        await inventoryAPI.stockIn({ productId: selectedProductId, quantity, reason });
      } else {
        await inventoryAPI.stockOut({ productId: selectedProductId, quantity, reason });
      }
      fetchData();
      alert(`Successfully recorded ${movementType} of ${quantity} units!`);
    } catch (e) {
      alert("Error recording stock movement: " + e.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Stock & Inventory Movements</h1>
        <p className="text-xs text-slate-500 mt-1 font-medium">
          Execute Stock In and Stock Out adjustments with automated audit trail logging.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stock Action Form */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm h-fit">
          <div className="flex items-center gap-2 pb-4 border-b border-slate-100 mb-4">
            <Boxes className="w-5 h-5 text-blue-600" />
            <h2 className="font-bold text-sm text-slate-900">Record Stock Adjustment</h2>
          </div>

          <form onSubmit={handleStockAction} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Select Product</label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:border-blue-500 font-medium"
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.id}) - Current Stock: {p.current_stock}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Movement Type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { setMovementType('STOCK_IN'); setReason('Warehouse Stock Restock'); }}
                  className={`p-3 rounded-xl border font-bold flex items-center justify-center gap-2 transition-all ${
                    movementType === 'STOCK_IN'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-sm'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Stock In</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMovementType('STOCK_OUT'); setReason('Sales Dispatch'); }}
                  className={`p-3 rounded-xl border font-bold flex items-center justify-center gap-2 transition-all ${
                    movementType === 'STOCK_OUT'
                      ? 'bg-amber-50 text-amber-700 border-amber-300 shadow-sm'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  <MinusCircle className="w-4 h-4" />
                  <span>Stock Out</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Quantity (Units)</label>
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 1)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:border-blue-500 font-bold text-sm"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Reason / Reference Notes</label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:border-blue-500"
                placeholder="e.g. Supplier PO #4091"
              />
            </div>

            <button
              type="submit"
              className={`w-full font-bold text-xs py-3.5 rounded-xl text-white shadow-lg transition-all ${
                movementType === 'STOCK_IN'
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
                  : 'bg-amber-600 hover:bg-amber-700 shadow-amber-500/20'
              }`}
            >
              Confirm {movementType === 'STOCK_IN' ? 'Stock Addition' : 'Stock Outflow'}
            </button>
          </form>
        </div>

        {/* Audit Trail & Current Stock Table */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-600" />
              <h2 className="font-bold text-sm text-slate-900">Inventory Audit & Movement History</h2>
            </div>
            <span className="text-xs text-slate-500 font-medium">{logs.length} Logged Entries</span>
          </div>

          <div className="overflow-x-auto max-h-[420px]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 font-semibold uppercase text-[10px]">
                  <th className="p-3">Type</th>
                  <th className="p-3">Product Name</th>
                  <th className="p-3">Quantity</th>
                  <th className="p-3">Reason</th>
                  <th className="p-3">User</th>
                  <th className="p-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-3">
                      {log.type === 'STOCK_IN' ? (
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 text-[10px]">
                          <ArrowUpRight className="w-3 h-3" />
                          <span>STOCK IN</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200 text-[10px]">
                          <ArrowDownRight className="w-3 h-3" />
                          <span>STOCK OUT</span>
                        </span>
                      )}
                    </td>
                    <td className="p-3 font-semibold text-slate-900">{log.product_name}</td>
                    <td className="p-3 font-extrabold text-slate-900">{log.quantity} units</td>
                    <td className="p-3 text-slate-600">{log.reason}</td>
                    <td className="p-3 text-slate-500">{log.performed_by || 'Admin'}</td>
                    <td className="p-3 text-slate-400 font-mono text-[10px]">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inventory;

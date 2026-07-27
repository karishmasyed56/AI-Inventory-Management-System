import React, { useEffect, useState } from 'react';
import { salesService, productService } from '../services/api';
import Modal from '../components/common/Modal';
import { ShoppingCart, Plus, Trash2, Printer, FileText, CheckCircle } from 'lucide-react';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cart & Form State
  const [customerName, setCustomerName] = useState('Acme Corporation');
  const [customerEmail, setCustomerEmail] = useState('billing@acme.com');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [discount, setDiscount] = useState('0');
  const [tax, setTax] = useState('0');
  const [cartItems, setCartItems] = useState([]);

  // Selected item inputs
  const [selectedProdId, setSelectedProdId] = useState('');
  const [itemQty, setItemQty] = useState(1);

  // Invoice Modal
  const [activeInvoice, setActiveInvoice] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [salesRes, prodRes] = await Promise.all([
        salesService.getSales(),
        productService.getProducts({ limit: 100 })
      ]);
      if (salesRes.data.success) setSales(salesRes.data.sales);
      if (prodRes.data.success) {
        setProducts(prodRes.data.products);
        if (prodRes.data.products.length > 0) {
          setSelectedProdId(prodRes.data.products[0].id.toString());
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    const prod = products.find(p => p.id.toString() === selectedProdId);
    if (!prod) return;

    if (itemQty > prod.current_stock) {
      alert(`Only ${prod.current_stock} units available in stock!`);
      return;
    }

    const existingIdx = cartItems.findIndex(i => i.product_id === prod.id);
    if (existingIdx > -1) {
      const updated = [...cartItems];
      updated[existingIdx].quantity += parseInt(itemQty);
      setCartItems(updated);
    } else {
      setCartItems([
        ...cartItems,
        {
          product_id: prod.id,
          name: prod.name,
          sku: prod.sku,
          price: prod.selling_price,
          cost: prod.purchase_price,
          quantity: parseInt(itemQty)
        }
      ]);
    }
  };

  const handleRemoveFromCart = (index) => {
    setCartItems(cartItems.filter((_, i) => i !== index));
  };

  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const totalCost = cartItems.reduce((acc, item) => acc + (item.cost * item.quantity), 0);
  const totalAmount = Math.max(0, subtotal - parseFloat(discount || 0) + parseFloat(tax || 0));
  const estimatedProfit = Math.max(0, (subtotal - totalCost) - parseFloat(discount || 0));

  const handleCompleteSale = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return alert('Please add at least one item to cart!');

    try {
      const res = await salesService.createSale({
        customer_name: customerName,
        customer_email: customerEmail,
        payment_method: paymentMethod,
        discount: parseFloat(discount || 0),
        tax: parseFloat(tax || 0),
        items: cartItems.map(i => ({ product_id: i.product_id, quantity: i.quantity, price: i.price }))
      });

      if (res.data.success) {
        alert(`Sale completed successfully! Invoice #${res.data.invoiceNumber}`);
        setCartItems([]);
        loadData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error processing sale');
    }
  };

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Sales & Invoicing Module</h1>
        <p className="text-xs text-slate-500">Record customer sales, calculate net profit, auto-deduct stock, and generate receipts</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Sales Entry & Cart */}
        <div className="lg:col-span-2 space-y-4">
          
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-blue-500" />
              New Customer Transaction
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Customer Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Customer Email</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl outline-none"
                >
                  <option value="Credit Card">Credit Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                  <option value="UPI / Wallet">UPI / Digital Wallet</option>
                </select>
              </div>
            </div>

            {/* Add Item Bar */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3 items-end text-xs">
              <div className="flex-1">
                <label className="block font-semibold mb-1">Select Product</label>
                <select
                  value={selectedProdId}
                  onChange={(e) => setSelectedProdId(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 rounded-xl outline-none border border-slate-200 dark:border-slate-700"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} — ${parseFloat(p.selling_price).toFixed(2)} (Stock: {p.current_stock})
                    </option>
                  ))}
                </select>
              </div>

              <div className="w-24">
                <label className="block font-semibold mb-1">Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={itemQty}
                  onChange={(e) => setItemQty(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 rounded-xl outline-none border border-slate-200 dark:border-slate-700"
                />
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5 transition-all shadow-md"
              >
                <Plus className="w-4 h-4" /> Add Item
              </button>
            </div>

            {/* Cart Table */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800 font-bold text-slate-500">
                    <th className="py-2.5 px-3">Item Description</th>
                    <th className="py-2.5 px-3">Unit Price</th>
                    <th className="py-2.5 px-3">Qty</th>
                    <th className="py-2.5 px-3">Subtotal</th>
                    <th className="py-2.5 px-3 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {cartItems.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-6 text-center text-slate-400">Cart is empty. Add products above.</td>
                    </tr>
                  ) : (
                    cartItems.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-3 font-semibold">{item.name}</td>
                        <td className="py-2.5 px-3">${item.price.toFixed(2)}</td>
                        <td className="py-2.5 px-3 font-bold">{item.quantity}</td>
                        <td className="py-2.5 px-3 font-bold text-blue-600 dark:text-blue-400">
                          ${(item.price * item.quantity).toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => handleRemoveFromCart(idx)}
                            className="p-1 text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          </div>

        </div>

        {/* Right Side: Order Calculation & Checkout */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white mb-4">Order Summary</h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Cart Subtotal</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">${subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center">
                <span>Discount ($)</span>
                <input
                  type="number"
                  min="0"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="w-24 px-2.5 py-1 text-right bg-slate-100 dark:bg-slate-800 rounded-lg outline-none font-semibold"
                />
              </div>

              <div className="flex justify-between items-center">
                <span>Tax ($)</span>
                <input
                  type="number"
                  min="0"
                  value={tax}
                  onChange={(e) => setTax(e.target.value)}
                  className="w-24 px-2.5 py-1 text-right bg-slate-100 dark:bg-slate-800 rounded-lg outline-none font-semibold"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-extrabold">
                <span>Total Amount</span>
                <span className="text-xl text-blue-600 dark:text-blue-400">${totalAmount.toFixed(2)}</span>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 flex justify-between items-center text-xs text-emerald-700 dark:text-emerald-300 font-bold">
                <span>Est. Net Profit</span>
                <span>${estimatedProfit.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleCompleteSale}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-extrabold text-sm shadow-xl shadow-blue-500/25 hover:opacity-95 transition-all"
          >
            Complete Sale & Issue Invoice
          </button>
        </div>

      </div>

      {/* Transaction History Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-bold text-sm text-slate-900 dark:text-white">
          Completed Invoices & Sales Records
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                <th className="py-3.5 px-4">Invoice #</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Total Amount</th>
                <th className="py-3.5 px-4">Net Profit</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-right">Invoice Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">Loading sales records...</td>
                </tr>
              ) : sales.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">{s.invoice_number}</td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900 dark:text-slate-100">{s.customer_name}</div>
                    <div className="text-[10px] text-slate-400">{s.customer_email}</div>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">${parseFloat(s.total_amount).toFixed(2)}</td>
                  <td className="py-3 px-4 font-bold text-emerald-600 dark:text-emerald-400">${parseFloat(s.net_profit).toFixed(2)}</td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold text-[10px]">
                      {s.payment_method}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400">{new Date(s.created_at).toLocaleDateString()}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => setActiveInvoice(s)}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 font-bold hover:bg-blue-100 transition-colors flex items-center gap-1.5 ml-auto"
                    >
                      <FileText className="w-3.5 h-3.5" /> View Invoice
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Modal */}
      <Modal isOpen={!!activeInvoice} onClose={() => setActiveInvoice(null)} title={`Invoice ${activeInvoice?.invoice_number}`}>
        {activeInvoice && (
          <div className="space-y-4 text-xs font-sans">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex justify-between items-center">
              <div>
                <div className="font-bold text-base text-blue-600">APEX AI ENTERPRISE</div>
                <div className="text-slate-400 text-[10px]">Official Tax Invoice</div>
              </div>
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-slate-400 font-semibold">Billed To:</div>
                <div className="font-bold text-sm text-slate-900 dark:text-white">{activeInvoice.customer_name}</div>
                <div className="text-slate-500">{activeInvoice.customer_email}</div>
              </div>
              <div className="text-right">
                <div className="text-slate-400 font-semibold">Payment Method:</div>
                <div className="font-bold text-slate-900 dark:text-white">{activeInvoice.payment_method}</div>
                <div className="text-slate-500">Date: {new Date(activeInvoice.created_at).toLocaleDateString()}</div>
              </div>
            </div>

            <div className="pt-2">
              <div className="font-bold mb-2 text-slate-900 dark:text-white">Order Details</div>
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/60 font-mono text-[11px] space-y-1">
                {JSON.parse(activeInvoice.items_json || '[]').map((item, i) => (
                  <div key={i} className="flex justify-between">
                    <span>{item.name || `Product #${item.product_id}`} x {item.quantity}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-right space-y-1">
              <div>Discount: -${parseFloat(activeInvoice.discount).toFixed(2)}</div>
              <div>Tax: +${parseFloat(activeInvoice.tax).toFixed(2)}</div>
              <div className="text-base font-extrabold text-blue-600 dark:text-blue-400">Total Billed: ${parseFloat(activeInvoice.total_amount).toFixed(2)}</div>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};

export default Sales;

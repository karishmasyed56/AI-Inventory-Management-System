const { getDB } = require('../config/database');

async function createSale(req, res, next) {
  try {
    const db = await getDB();
    const { customer_name, customer_email, items, discount = 0, tax = 0, payment_method = 'Credit Card' } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Sale items are required' });
    }

    let subtotal = 0;
    let totalCost = 0;

    // Validate stock and compute totals
    for (const item of items) {
      const prod = await db.get('SELECT * FROM products WHERE id = ?', [item.product_id]);
      if (!prod) {
        return res.status(404).json({ success: false, message: `Product ID #${item.product_id} not found` });
      }
      if (prod.current_stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for product '${prod.name}'` });
      }

      subtotal += prod.selling_price * item.quantity;
      totalCost += prod.purchase_price * item.quantity;
    }

    const totalAmount = subtotal - parseFloat(discount) + parseFloat(tax);
    const netProfit = (subtotal - totalCost) - parseFloat(discount);
    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;

    // Deduct Stock and log movement
    for (const item of items) {
      await db.run('UPDATE products SET current_stock = current_stock - ? WHERE id = ?', [item.quantity, item.product_id]);
      await db.run(
        `INSERT INTO inventory_logs (product_id, type, quantity, reason, performed_by) VALUES (?, 'STOCK_OUT', ?, ?, ?)`,
        [item.product_id, item.quantity, `Sale Invoice #${invoiceNumber}`, req.user ? req.user.name : 'System']
      );
    }

    // Insert Sale record
    const result = await db.run(
      `INSERT INTO sales (invoice_number, customer_name, customer_email, total_amount, discount, tax, net_profit, payment_method, items_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        invoiceNumber,
        customer_name || 'Walk-in Customer',
        customer_email || '',
        totalAmount,
        discount,
        tax,
        netProfit,
        payment_method,
        JSON.stringify(items)
      ]
    );

    // Insert System Notification
    await db.run(
      `INSERT INTO notifications (title, message, type) VALUES (?, ?, ?)`,
      [
        totalAmount >= 500 ? 'Large Sale Recorded' : 'New Sale Recorded',
        `Invoice ${invoiceNumber} created for ${customer_name || 'Customer'} ($${totalAmount.toFixed(2)}).`,
        totalAmount >= 500 ? 'LARGE_SALES' : 'NEW_SALES'
      ]
    );

    // Activity Log
    await db.run(
      `INSERT INTO activity_logs (user_name, action, module, details) VALUES (?, ?, ?, ?)`,
      [req.user ? req.user.name : 'System', 'Create Sale', 'Sales', `Created invoice ${invoiceNumber} for $${totalAmount.toFixed(2)}`]
    );

    res.status(201).json({
      success: true,
      message: 'Sale recorded successfully',
      invoiceNumber,
      saleId: result.lastID,
      totalAmount,
      netProfit
    });
  } catch (err) {
    next(err);
  }
}

async function getSales(req, res, next) {
  try {
    const db = await getDB();
    const sales = await db.all('SELECT * FROM sales ORDER BY created_at DESC LIMIT 100');
    res.json({ success: true, sales });
  } catch (err) {
    next(err);
  }
}

async function getSalesAnalytics(req, res, next) {
  try {
    const db = await getDB();

    // Today's Sales
    const today = await db.get(`SELECT SUM(total_amount) as total FROM sales WHERE date(created_at) = date('now')`);
    
    // Monthly Sales
    const monthly = await db.get(`SELECT SUM(total_amount) as total, SUM(net_profit) as profit FROM sales WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')`);

    // Top Selling Products (by quantity)
    const products = await db.all(`SELECT id, name, current_stock, selling_price FROM products`);
    const salesData = await db.all(`SELECT items_json FROM sales`);

    const prodSalesMap = {};
    for (const s of salesData) {
      try {
        const items = JSON.parse(s.items_json);
        for (const item of items) {
          prodSalesMap[item.product_id] = (prodSalesMap[item.product_id] || 0) + item.quantity;
        }
      } catch (e) {}
    }

    const topSelling = products
      .map(p => ({ ...p, total_sold: prodSalesMap[p.id] || 0 }))
      .sort((a, b) => b.total_sold - a.total_sold);

    res.json({
      success: true,
      todaySales: today ? (today.total || 0) : 0,
      monthlySales: monthly ? (monthly.total || 0) : 0,
      monthlyProfit: monthly ? (monthly.profit || 0) : 0,
      topSelling: topSelling.slice(0, 5),
      worstSelling: [...topSelling].reverse().slice(0, 5)
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createSale,
  getSales,
  getSalesAnalytics
};

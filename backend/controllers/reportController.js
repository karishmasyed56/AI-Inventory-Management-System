const { getDB } = require('../config/database');

async function getInventoryReport(req, res, next) {
  try {
    const db = await getDB();
    const products = await db.all(`
      SELECT p.id, p.name, p.sku, c.name as category, s.name as supplier, 
             p.purchase_price, p.selling_price, p.current_stock, p.minimum_stock,
             (p.current_stock * p.purchase_price) as valuation
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      ORDER BY p.name ASC
    `);

    const totalValuation = products.reduce((acc, item) => acc + item.valuation, 0);

    res.json({
      success: true,
      reportType: 'Inventory Summary Report',
      generatedAt: new Date().toISOString(),
      summary: {
        totalProducts: products.length,
        totalValuation
      },
      data: products
    });
  } catch (err) {
    next(err);
  }
}

async function getSalesReport(req, res, next) {
  try {
    const db = await getDB();
    const sales = await db.all('SELECT * FROM sales ORDER BY created_at DESC');

    const totalRevenue = sales.reduce((acc, s) => acc + s.total_amount, 0);
    const totalProfit = sales.reduce((acc, s) => acc + s.net_profit, 0);

    res.json({
      success: true,
      reportType: 'Sales & Financial Report',
      generatedAt: new Date().toISOString(),
      summary: {
        totalOrders: sales.length,
        totalRevenue,
        totalProfit
      },
      data: sales
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getInventoryReport,
  getSalesReport
};

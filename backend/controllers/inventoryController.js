const { getDB } = require('../config/database');

async function adjustStock(req, res, next) {
  try {
    const db = await getDB();
    const { product_id, type, quantity, reason } = req.body;
    // type: STOCK_IN, STOCK_OUT, TRANSFER, DAMAGED, ADJUSTMENT

    if (!product_id || !type || !quantity || quantity <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid stock adjustment parameters' });
    }

    const product = await db.get('SELECT * FROM products WHERE id = ?', [product_id]);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    let newStock = product.current_stock;
    const qty = parseInt(quantity);

    if (type === 'STOCK_IN') {
      newStock += qty;
    } else if (['STOCK_OUT', 'TRANSFER', 'DAMAGED'].includes(type)) {
      if (product.current_stock < qty) {
        return res.status(400).json({ success: false, message: `Insufficient stock! Current stock is ${product.current_stock}` });
      }
      newStock -= qty;
    } else if (type === 'ADJUSTMENT') {
      newStock = qty; // direct override
    }

    // Update Product Stock
    await db.run('UPDATE products SET current_stock = ? WHERE id = ?', [newStock, product_id]);

    // Insert Inventory Log
    const performedBy = req.user ? req.user.name : 'System';
    await db.run(
      `INSERT INTO inventory_logs (product_id, type, quantity, reason, performed_by) VALUES (?, ?, ?, ?, ?)`,
      [product_id, type, qty, reason || '', performedBy]
    );

    // Activity Log
    await db.run(
      `INSERT INTO activity_logs (user_name, action, module, details) VALUES (?, ?, ?, ?)`,
      [performedBy, `${type} Adjustment`, 'Inventory', `${type} ${qty} units for ${product.name}. New Stock: ${newStock}`]
    );

    // Notification check
    if (newStock === 0) {
      await db.run(
        `INSERT INTO notifications (title, message, type) VALUES (?, ?, ?)`,
        ['Out of Stock Alert', `${product.name} is now out of stock!`, 'OUT_OF_STOCK']
      );
    } else if (newStock <= product.minimum_stock) {
      await db.run(
        `INSERT INTO notifications (title, message, type) VALUES (?, ?, ?)`,
        ['Low Stock Alert', `${product.name} stock level (${newStock}) is below minimum threshold (${product.minimum_stock}).`, 'LOW_STOCK']
      );
    }

    res.json({
      success: true,
      message: `Stock updated successfully (${type})`,
      current_stock: newStock
    });
  } catch (err) {
    next(err);
  }
}

async function getInventoryLogs(req, res, next) {
  try {
    const db = await getDB();
    const logs = await db.all(`
      SELECT il.*, p.name as product_name, p.sku
      FROM inventory_logs il
      JOIN products p ON il.product_id = p.id
      ORDER BY il.created_at DESC
      LIMIT 100
    `);

    res.json({ success: true, logs });
  } catch (err) {
    next(err);
  }
}

async function getActivityLogs(req, res, next) {
  try {
    const db = await getDB();
    const logs = await db.all(`
      SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 100
    `);

    res.json({ success: true, logs });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  adjustStock,
  getInventoryLogs,
  getActivityLogs
};

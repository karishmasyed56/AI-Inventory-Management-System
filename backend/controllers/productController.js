const { getDB } = require('../config/database');

async function getProducts(req, res, next) {
  try {
    const db = await getDB();
    const { search, category_id, supplier_id, status, region, min_price, max_price, sort_by, order = 'ASC', page = 1, limit = 50 } = req.query;

    let query = `
      SELECT p.*, c.name as category_name, c.icon as category_icon, s.name as supplier_name 
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ` AND (p.name LIKE ? OR p.sku LIKE ? OR p.barcode LIKE ?)`;
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    if (category_id) {
      query += ` AND p.category_id = ?`;
      params.push(category_id);
    }

    if (supplier_id) {
      query += ` AND p.supplier_id = ?`;
      params.push(supplier_id);
    }

    if (region) {
      query += ` AND (p.name LIKE ? OR s.address LIKE ?)`;
      const regTerm = `%${region}%`;
      params.push(regTerm, regTerm);
    }

    if (status === 'LOW_STOCK') {
      query += ` AND p.current_stock > 0 AND p.current_stock <= p.minimum_stock`;
    } else if (status === 'OUT_OF_STOCK') {
      query += ` AND p.current_stock = 0`;
    } else if (status === 'HEALTHY') {
      query += ` AND p.current_stock > p.minimum_stock`;
    }

    if (min_price) {
      query += ` AND p.selling_price >= ?`;
      params.push(min_price);
    }

    if (max_price) {
      query += ` AND p.selling_price <= ?`;
      params.push(max_price);
    }

    // Sorting support (price, quantity, name, created_at, sku)
    const validSortFields = {
      'name': 'p.name',
      'price': 'p.selling_price',
      'selling_price': 'p.selling_price',
      'quantity': 'p.current_stock',
      'current_stock': 'p.current_stock',
      'created_at': 'p.created_at',
      'sku': 'p.sku'
    };
    const sortField = validSortFields[sort_by] || 'p.created_at';
    const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    query += ` ORDER BY ${sortField} ${sortOrder}`;

    // Pagination
    const offset = (page - 1) * limit;
    query += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const products = await db.all(query, params);

    // Count total matching
    const countQuery = `SELECT COUNT(*) as count FROM products p WHERE 1=1`;
    const totalCount = await db.get(countQuery);

    res.json({
      success: true,
      products,
      pagination: {
        total: totalCount.count,
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (err) {
    next(err);
  }
}

async function getProductById(req, res, next) {
  try {
    const db = await getDB();
    const product = await db.get(
      `SELECT p.*, c.name as category_name, s.name as supplier_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       LEFT JOIN suppliers s ON p.supplier_id = s.id 
       WHERE p.id = ?`,
      [req.params.id]
    );

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
}

async function createProduct(req, res, next) {
  try {
    const db = await getDB();
    const {
      name, sku, barcode, category_id, supplier_id,
      purchase_price, selling_price, current_stock, minimum_stock,
      expiry_date, image_url
    } = req.body;

    const generatedSku = sku || `SKU-${Date.now().toString().slice(-6)}`;
    const generatedBarcode = barcode || `BAR-${Math.floor(100000000000 + Math.random() * 900000000000)}`;

    const result = await db.run(
      `INSERT INTO products 
       (name, sku, barcode, category_id, supplier_id, purchase_price, selling_price, current_stock, minimum_stock, expiry_date, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        generatedSku,
        generatedBarcode,
        category_id || null,
        supplier_id || null,
        purchase_price || 0,
        selling_price || 0,
        current_stock || 0,
        minimum_stock || 5,
        expiry_date || null,
        image_url || 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=300'
      ]
    );

    // Activity Log
    await db.run(
      `INSERT INTO activity_logs (user_name, action, module, details) VALUES (?, ?, ?, ?)`,
      [req.user ? req.user.name : 'System', 'Create Product', 'Products', `Created product ${name} (${generatedSku})`]
    );

    // Smart Notification (Requirement #7)
    await db.run(
      `INSERT INTO notifications (title, message, type) VALUES (?, ?, ?)`,
      ['New Product Added', `Product '${name}' (${generatedSku}) added to inventory catalog.`, 'NEW_PRODUCT']
    );

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      productId: result.lastID
    });
  } catch (err) {
    next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const db = await getDB();
    const { id } = req.params;
    const {
      name, sku, barcode, category_id, supplier_id,
      purchase_price, selling_price, current_stock, minimum_stock,
      expiry_date, image_url
    } = req.body;

    await db.run(
      `UPDATE products SET 
       name = ?, sku = ?, barcode = ?, category_id = ?, supplier_id = ?,
       purchase_price = ?, selling_price = ?, current_stock = ?, minimum_stock = ?,
       expiry_date = ?, image_url = ?
       WHERE id = ?`,
      [
        name, sku, barcode, category_id, supplier_id,
        purchase_price, selling_price, current_stock, minimum_stock,
        expiry_date, image_url, id
      ]
    );

    // Activity Log
    await db.run(
      `INSERT INTO activity_logs (user_name, action, module, details) VALUES (?, ?, ?, ?)`,
      [req.user ? req.user.name : 'System', 'Update Product', 'Products', `Updated product ID #${id}`]
    );

    res.json({ success: true, message: 'Product updated successfully' });
  } catch (err) {
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const db = await getDB();
    const { id } = req.params;

    const prod = await db.get('SELECT name FROM products WHERE id = ?', [id]);
    await db.run('DELETE FROM products WHERE id = ?', [id]);

    // Activity Log
    await db.run(
      `INSERT INTO activity_logs (user_name, action, module, details) VALUES (?, ?, ?, ?)`,
      [req.user ? req.user.name : 'System', 'Delete Product', 'Products', `Deleted product ${prod ? prod.name : id}`]
    );

    // Smart Notification (Requirement #7)
    await db.run(
      `INSERT INTO notifications (title, message, type) VALUES (?, ?, ?)`,
      ['Product Deleted', `Product '${prod ? prod.name : id}' removed from catalog.`, 'DELETE_PRODUCT']
    );

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};

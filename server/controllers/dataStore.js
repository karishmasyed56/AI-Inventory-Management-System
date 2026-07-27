const fs = require('fs');
const path = require('path');

const CSV_PATH = path.join(__dirname, '..', 'ml', 'dataset', 'inventory_dataset.csv');
const OVERLAY_PATH = path.join(__dirname, '..', 'ml', 'dataset', 'inventory_overlay.json');

// Ensure directory exists
const datasetDir = path.dirname(CSV_PATH);
if (!fs.existsSync(datasetDir)) {
  fs.mkdirSync(datasetDir, { recursive: true });
}

// Initial overlay structure
function getInitialOverlay() {
  return {
    addedProducts: [],
    updatedProducts: {},
    deletedProductIds: [],
    inventoryLogs: [
      {
        id: 1,
        product_id: "PRD-1001",
        product_name: "MacBook Pro 16",
        type: "STOCK_IN",
        quantity: 25,
        reason: "Initial Warehouse Stock Arrival",
        performed_by: "Admin User",
        timestamp: new Date(Date.now() - 3600000 * 24).toISOString()
      },
      {
        id: 2,
        product_id: "PRD-1007",
        product_name: "Gel Ink Pen Pack 10x",
        type: "STOCK_OUT",
        quantity: 10,
        reason: "Customer Order Dispatch",
        performed_by: "Manager User",
        timestamp: new Date(Date.now() - 3600000 * 12).toISOString()
      }
    ],
    salesLogs: [
      {
        id: "INV-2026-001",
        customer_name: "Tech Corp Inc",
        total_amount: 3499.98,
        items_count: 2,
        payment_method: "Credit Card",
        timestamp: new Date(Date.now() - 3600000 * 5).toISOString()
      }
    ],
    notifications: [
      {
        id: 1,
        title: "Critical Low Stock Alert",
        message: "Gel Ink Pen Pack 10x is below minimum stock threshold (15 units remaining).",
        type: "LOW_STOCK",
        is_read: false,
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: 2,
        title: "AI Restock Recommendation Ready",
        message: "Random Forest model recommended restock for 4 high-demand products.",
        type: "AI_PREDICTION",
        is_read: false,
        timestamp: new Date(Date.now() - 3600000 * 1).toISOString()
      }
    ],
    activityLogs: [
      {
        id: 1,
        user_name: "Admin User",
        action: "Stock Restock Executed",
        module: "Inventory",
        details: "Added +25 units for MacBook Pro 16",
        timestamp: new Date(Date.now() - 3600000 * 4).toISOString()
      }
    ]
  };
}

function readOverlay() {
  try {
    if (!fs.existsSync(OVERLAY_PATH)) {
      const initial = getInitialOverlay();
      fs.writeFileSync(OVERLAY_PATH, JSON.stringify(initial, null, 2));
      return initial;
    }
    const data = fs.readFileSync(OVERLAY_PATH, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading overlay file:", err);
    return getInitialOverlay();
  }
}

function writeOverlay(overlay) {
  try {
    fs.writeFileSync(OVERLAY_PATH, JSON.stringify(overlay, null, 2));
  } catch (err) {
    console.error("Error writing overlay file:", err);
  }
}

// Simple fast CSV line parser
function parseCSV(content) {
  const lines = content.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length === 0) return [];
  
  const headers = parseCSVLine(lines[0]);
  const records = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length === headers.length) {
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h.trim()] = values[idx].trim();
      });
      records.push(obj);
    }
  }
  return records;
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

function loadMergedProducts() {
  let csvProducts = [];
  if (fs.existsSync(CSV_PATH)) {
    const csvRaw = fs.readFileSync(CSV_PATH, 'utf8');
    const rawRows = parseCSV(csvRaw);
    csvProducts = rawRows.map(r => ({
      id: r['Product ID'] || r['id'],
      store_id: r['Store ID'] || 'ST-101',
      name: r['Product Name'] || r['name'] || 'Item',
      sku: r['SKU'] || `SKU-${r['Product ID']}`,
      barcode: r['Barcode'] || '890123000000',
      category: r['Category'] || 'General',
      region: r['Region'] || 'North',
      current_stock: parseInt(r['Inventory Level'] || r['current_stock'] || '0', 10),
      minimum_stock: parseInt(r['Minimum Stock'] || r['minimum_stock'] || '15', 10),
      purchase_price: parseFloat(r['Purchase Price'] || r['purchase_price'] || '10.00'),
      price: parseFloat(r['Price'] || r['price'] || '19.99'),
      units_sold: parseInt(r['Units Sold'] || '20', 10),
      units_ordered: parseInt(r['Units Ordered'] || '0', 10),
      demand_forecast: parseInt(r['Demand Forecast'] || '25', 10),
      discount: parseFloat(r['Discount'] || '0.0'),
      weather_condition: r['Weather Condition'] || 'Sunny',
      holiday_promotion: r['Holiday Promotion'] || 'No',
      competitor_pricing: parseFloat(r['Competitor Pricing'] || '19.99'),
      seasonality: r['Seasonality'] || 'Summer',
      image_url: r['Image URL'] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
      restock_required: r['Restock Required'] || 'Stock Sufficient'
    }));
  }

  const overlay = readOverlay();
  
  // Filter out deleted products
  let activeProducts = csvProducts.filter(p => !overlay.deletedProductIds.includes(p.id));
  
  // Apply product updates
  activeProducts = activeProducts.map(p => {
    if (overlay.updatedProducts[p.id]) {
      return { ...p, ...overlay.updatedProducts[p.id] };
    }
    return p;
  });
  
  // Append user added products
  const added = overlay.addedProducts || [];
  added.forEach(p => {
    if (!overlay.deletedProductIds.includes(p.id)) {
      const existingIdx = activeProducts.findIndex(ap => ap.id === p.id);
      if (existingIdx >= 0) {
        activeProducts[existingIdx] = { ...activeProducts[existingIdx], ...p };
      } else {
        activeProducts.push(p);
      }
    }
  });

  return activeProducts;
}

// DataStore API methods
const dataStore = {
  getProducts: ({ search, category, lowStock, sortBy, page = 1, limit = 50 }) => {
    let list = loadMergedProducts();
    
    if (category && category !== 'All') {
      list = list.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }
    
    if (lowStock === 'true' || lowStock === true) {
      list = list.filter(p => p.current_stock <= p.minimum_stock);
    }
    
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.sku.toLowerCase().includes(q) || 
        p.category.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    }
    
    if (sortBy) {
      if (sortBy === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
      if (sortBy === 'stock_low') list.sort((a, b) => a.current_stock - b.current_stock);
      if (sortBy === 'stock_high') list.sort((a, b) => b.current_stock - a.current_stock);
      if (sortBy === 'price_high') list.sort((a, b) => b.price - a.price);
      if (sortBy === 'price_low') list.sort((a, b) => a.price - b.price);
    }

    const total = list.length;
    const startIndex = (page - 1) * limit;
    const paginated = list.slice(startIndex, startIndex + limit);

    return {
      total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      totalPages: Math.ceil(total / limit) || 1,
      products: paginated
    };
  },

  getProductById: (id) => {
    const list = loadMergedProducts();
    return list.find(p => p.id === id || String(p.id) === String(id));
  },

  addProduct: (productData) => {
    const overlay = readOverlay();
    const id = `PRD-${1000 + (loadMergedProducts().length + 1)}`;
    const newProduct = {
      id,
      store_id: productData.store_id || 'ST-101',
      name: productData.name,
      sku: productData.sku || `SKU-${productData.category?.slice(0,3).toUpperCase() || 'GEN'}-${Date.now().toString().slice(-4)}`,
      barcode: productData.barcode || `890123${Math.floor(100000 + Math.random() * 900000)}`,
      category: productData.category || 'General',
      region: productData.region || 'North',
      current_stock: parseInt(productData.current_stock || 0, 10),
      minimum_stock: parseInt(productData.minimum_stock || 10, 10),
      purchase_price: parseFloat(productData.purchase_price || 10.0),
      price: parseFloat(productData.price || 19.99),
      units_sold: 0,
      units_ordered: 0,
      demand_forecast: parseInt(productData.minimum_stock || 10, 10) * 2,
      discount: parseFloat(productData.discount || 0),
      weather_condition: productData.weather_condition || 'Sunny',
      holiday_promotion: productData.holiday_promotion || 'No',
      competitor_pricing: parseFloat(productData.price || 19.99),
      seasonality: productData.seasonality || 'Summer',
      image_url: productData.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
      restock_required: parseInt(productData.current_stock || 0, 10) <= parseInt(productData.minimum_stock || 10, 10) ? 'Restock Required' : 'Stock Sufficient'
    };
    
    overlay.addedProducts.push(newProduct);
    overlay.activityLogs.unshift({
      id: Date.now(),
      user_name: "Admin User",
      action: "New Product Created",
      module: "Product Management",
      details: `Created product "${newProduct.name}" (${newProduct.id})`,
      timestamp: new Date().toISOString()
    });
    
    writeOverlay(overlay);
    return newProduct;
  },

  updateProduct: (id, updateData) => {
    const overlay = readOverlay();
    const existing = dataStore.getProductById(id);
    if (!existing) return null;
    
    const updated = { ...existing, ...updateData };
    
    // Update restock status dynamically
    if (updated.current_stock <= updated.minimum_stock) {
      updated.restock_required = "Restock Required";
    } else {
      updated.restock_required = "Stock Sufficient";
    }

    overlay.updatedProducts[id] = updated;
    
    overlay.activityLogs.unshift({
      id: Date.now(),
      user_name: "Admin User",
      action: "Product Updated",
      module: "Product Management",
      details: `Updated info/stock for product "${updated.name}" (${id})`,
      timestamp: new Date().toISOString()
    });
    
    writeOverlay(overlay);
    return updated;
  },

  deleteProduct: (id) => {
    const overlay = readOverlay();
    const existing = dataStore.getProductById(id);
    if (!existing) return false;
    
    if (!overlay.deletedProductIds.includes(id)) {
      overlay.deletedProductIds.push(id);
    }
    
    overlay.activityLogs.unshift({
      id: Date.now(),
      user_name: "Admin User",
      action: "Product Deleted",
      module: "Product Management",
      details: `Deleted product "${existing.name}" (${id})`,
      timestamp: new Date().toISOString()
    });

    writeOverlay(overlay);
    return true;
  },

  recordStockMovement: ({ productId, type, quantity, reason, user = "Admin User" }) => {
    const product = dataStore.getProductById(productId);
    if (!product) return null;

    const qty = parseInt(quantity, 10);
    let newStock = product.current_stock;
    if (type === 'STOCK_IN') {
      newStock += qty;
    } else if (type === 'STOCK_OUT') {
      newStock = Math.max(0, newStock - qty);
    }

    const updated = dataStore.updateProduct(productId, { current_stock: newStock });

    const overlay = readOverlay();
    const logEntry = {
      id: Date.now(),
      product_id: productId,
      product_name: product.name,
      type,
      quantity: qty,
      reason: reason || (type === 'STOCK_IN' ? 'Stock Restock' : 'Stock Consumption'),
      performed_by: user,
      timestamp: new Date().toISOString()
    };

    overlay.inventoryLogs.unshift(logEntry);

    // Trigger alert notification if low stock
    if (newStock <= product.minimum_stock) {
      overlay.notifications.unshift({
        id: Date.now(),
        title: "Low Stock Warning Alert",
        message: `${product.name} stock level drop to ${newStock} units (Threshold: ${product.minimum_stock}).`,
        type: "LOW_STOCK",
        is_read: false,
        timestamp: new Date().toISOString()
      });
    }

    writeOverlay(overlay);
    return { product: updated, log: logEntry };
  },

  getDashboardMetrics: () => {
    const products = loadMergedProducts();
    const totalProducts = products.length;
    const lowStockProducts = products.filter(p => p.current_stock <= p.minimum_stock);
    const lowStockCount = lowStockProducts.length;
    const healthyStockCount = products.filter(p => p.current_stock > p.minimum_stock && p.current_stock > 10).length;
    const criticalStockCount = products.filter(p => p.current_stock <= 5).length;
    
    const inventoryValue = products.reduce((acc, p) => acc + (p.current_stock * p.price), 0);
    const healthyPct = totalProducts > 0 ? Math.round((healthyStockCount / totalProducts) * 100) : 0;
    const lowStockPct = totalProducts > 0 ? Math.round((lowStockCount / totalProducts) * 100) : 0;
    const criticalPct = totalProducts > 0 ? Math.round((criticalStockCount / totalProducts) * 100) : 0;

    // Calculate Inventory Health Score (0-100 scale)
    const healthScore = Math.max(0, Math.min(100, Math.round(100 - (lowStockPct * 1.2) - (criticalPct * 2.5))));

    const overlay = readOverlay();
    
    // AI Alert Generation
    const aiAlerts = [];
    lowStockProducts.slice(0, 3).forEach(p => {
      aiAlerts.push({
        id: `alert-${p.id}`,
        title: `Low Stock: ${p.name}`,
        message: `${p.name} inventory is critically low (${p.current_stock} remaining). Reorder ${p.demand_forecast || 30} units.`,
        severity: p.current_stock <= 5 ? 'critical' : 'warning',
        recommended_action: `Order ${p.minimum_stock * 2} units`
      });
    });

    if (aiAlerts.length === 0) {
      aiAlerts.push({
        id: 'alert-healthy',
        title: 'Inventory Systems Optimal',
        message: 'All inventory categories operate within healthy buffer safety margins.',
        severity: 'info',
        recommended_action: 'Routine weekly audit'
      });
    }

    return {
      totalProducts,
      lowStockCount,
      healthyStockCount,
      criticalStockCount,
      inventoryValue: roundVal(inventoryValue),
      inventoryHealthScore: healthScore,
      healthyPercentage: healthyPct,
      lowStockPercentage: lowStockPct,
      criticalPercentage: criticalPct,
      todaysSales: 4280.50,
      todaysPurchases: 1850.00,
      aiAlerts,
      recentActivities: overlay.activityLogs.slice(0, 8),
      notifications: overlay.notifications.slice(0, 8)
    };
  },

  getAnalyticsData: () => {
    const products = loadMergedProducts();
    
    // Category distribution
    const categoryTotals = {};
    const categoryStock = {};
    products.forEach(p => {
      categoryTotals[p.category] = (categoryTotals[p.category] || 0) + (p.current_stock * p.price);
      categoryStock[p.category] = (categoryStock[p.category] || 0) + p.current_stock;
    });

    const categorySales = Object.keys(categoryTotals).map(cat => ({
      category: cat,
      value: roundVal(categoryTotals[cat]),
      stock: categoryStock[cat]
    }));

    const topSelling = [...products]
      .sort((a, b) => b.units_sold - a.units_sold)
      .slice(0, 6)
      .map(p => ({
        id: p.id,
        name: p.name,
        category: p.category,
        units_sold: p.units_sold,
        revenue: roundVal(p.units_sold * p.price),
        current_stock: p.current_stock
      }));

    const monthlySales = [
      { month: 'Jan', sales: 42000, revenue: 84000 },
      { month: 'Feb', sales: 48000, revenue: 96000 },
      { month: 'Mar', sales: 51000, revenue: 102000 },
      { month: 'Apr', sales: 49000, revenue: 98000 },
      { month: 'May', sales: 58000, revenue: 116000 },
      { month: 'Jun', sales: 64000, revenue: 128000 },
      { month: 'Jul', sales: 72000, revenue: 144000 }
    ];

    return {
      categorySales,
      topSellingProducts: topSelling,
      monthlySales,
      totalInventoryValue: roundVal(products.reduce((a, b) => a + (b.current_stock * b.price), 0)),
      totalUnitsInStock: products.reduce((a, b) => a + b.current_stock, 0)
    };
  },

  getInventoryLogs: () => {
    const overlay = readOverlay();
    return overlay.inventoryLogs || [];
  },

  getNotifications: () => {
    const overlay = readOverlay();
    return overlay.notifications || [];
  },

  getActivityLogs: () => {
    const overlay = readOverlay();
    return overlay.activityLogs || [];
  }
};

function roundVal(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

module.exports = dataStore;

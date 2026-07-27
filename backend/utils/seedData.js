const { getDB } = require('../config/database');
const bcrypt = require('bcryptjs');

async function seed() {
  console.log('🌱 Starting Enterprise Inventory Database Seed...');
  const db = await getDB();

  // Clear existing data
  await db.exec(`
    DELETE FROM activity_logs;
    DELETE FROM notifications;
    DELETE FROM purchase_orders;
    DELETE FROM sales;
    DELETE FROM inventory_logs;
    DELETE FROM products;
    DELETE FROM suppliers;
    DELETE FROM categories;
    DELETE FROM users;
  `);

  // 1. Seed Users
  const adminPassword = await bcrypt.hash('admin123', 10);
  const managerPassword = await bcrypt.hash('manager123', 10);

  await db.run(
    `INSERT INTO users (name, email, password, role, avatar) VALUES (?, ?, ?, ?, ?)`,
    ['Sarah Jenkins', 'admin@enterprise.com', adminPassword, 'Admin', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150']
  );
  await db.run(
    `INSERT INTO users (name, email, password, role, avatar) VALUES (?, ?, ?, ?, ?)`,
    ['Alex Rivera', 'manager@enterprise.com', managerPassword, 'Manager', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150']
  );

  // 2. Seed Categories
  const categories = [
    { name: 'Electronics & Computing', icon: 'Cpu', description: 'Laptops, peripherals, and modern computing devices' },
    { name: 'Office Supplies & Stationery', icon: 'PenTool', description: 'Pens, paper, notebooks, and desk accessories' },
    { name: 'Groceries & Consumables', icon: 'ShoppingBag', description: 'Pantry goods, rice, grains, and packaged food' },
    { name: 'Apparel & Wearables', icon: 'Shirt', description: 'Corporate uniforms, shirts, and accessories' },
    { name: 'Industrial & Hardware', icon: 'Wrench', description: 'Tools, cables, power adapters, and hardware' }
  ];

  const catMap = {};
  for (const cat of categories) {
    const res = await db.run(
      `INSERT INTO categories (name, icon, description) VALUES (?, ?, ?)`,
      [cat.name, cat.icon, cat.description]
    );
    catMap[cat.name] = res.lastID;
  }

  // 3. Seed Suppliers
  const suppliers = [
    { name: 'TechLogix Global Corp', contact: 'Mark Vance', email: 'vance@techlogix.com', phone: '+1 800 555 0199', address: 'Silicon Valley, CA' },
    { name: 'Apex Stationery Wholesale', contact: 'Elena Rostova', email: 'sales@apexoffice.com', phone: '+1 800 555 0144', address: 'Chicago, IL' },
    { name: 'Global AgriFoods Inc', contact: 'Rajesh Kumar', email: 'rajesh@agrifoods.com', phone: '+1 800 555 0188', address: 'Houston, TX' },
    { name: 'Nexus Hardware Supplies', contact: 'David Miller', email: 'dmiller@nexushardware.com', phone: '+1 800 555 0122', address: 'Seattle, WA' }
  ];

  const supMap = {};
  for (const sup of suppliers) {
    const res = await db.run(
      `INSERT INTO suppliers (name, contact_person, email, phone, address) VALUES (?, ?, ?, ?, ?)`,
      [sup.name, sup.contact, sup.email, sup.phone, sup.address]
    );
    supMap[sup.name] = res.lastID;
  }

  // 4. Seed Products
  const products = [
    {
      name: 'MacBook Pro 16" M3 Max',
      sku: 'ELE-MBP-001',
      barcode: '8801234567891',
      category: 'Electronics & Computing',
      supplier: 'TechLogix Global Corp',
      purchase_price: 2100.00,
      selling_price: 2499.00,
      current_stock: 28,
      minimum_stock: 10,
      expiry_date: null,
      image_url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300'
    },
    {
      name: 'Wireless Ergonomic Mouse',
      sku: 'ELE-MSE-002',
      barcode: '8801234567892',
      category: 'Electronics & Computing',
      supplier: 'TechLogix Global Corp',
      purchase_price: 35.00,
      selling_price: 69.99,
      current_stock: 4,
      minimum_stock: 15,
      expiry_date: null,
      image_url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=300'
    },
    {
      name: '4K UltraHD USB-C Monitor 27"',
      sku: 'ELE-MON-003',
      barcode: '8801234567893',
      category: 'Electronics & Computing',
      supplier: 'TechLogix Global Corp',
      purchase_price: 290.00,
      selling_price: 420.00,
      current_stock: 12,
      minimum_stock: 5,
      expiry_date: null,
      image_url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=300'
    },
    {
      name: 'Gel Ballpoint Pens (Box of 50)',
      sku: 'OFF-PEN-010',
      barcode: '8801234567894',
      category: 'Office Supplies & Stationery',
      supplier: 'Apex Stationery Wholesale',
      purchase_price: 8.50,
      selling_price: 18.00,
      current_stock: 2,
      minimum_stock: 25,
      expiry_date: null,
      image_url: 'https://images.unsplash.com/photo-1585336261026-6757c54e3ed7?w=300'
    },
    {
      name: 'A4 Printing Paper (5 Reams)',
      sku: 'OFF-PPR-011',
      barcode: '8801234567895',
      category: 'Office Supplies & Stationery',
      supplier: 'Apex Stationery Wholesale',
      purchase_price: 18.00,
      selling_price: 32.00,
      current_stock: 45,
      minimum_stock: 20,
      expiry_date: null,
      image_url: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=300'
    },
    {
      name: 'Premium Basmati Rice (10 kg)',
      sku: 'GRO-RCE-020',
      barcode: '8801234567896',
      category: 'Groceries & Consumables',
      supplier: 'Global AgriFoods Inc',
      purchase_price: 14.00,
      selling_price: 24.50,
      current_stock: 80,
      minimum_stock: 25,
      expiry_date: '2027-12-31',
      image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300'
    },
    {
      name: 'Organic Whole Grain Oats (1 kg)',
      sku: 'GRO-OAT-021',
      barcode: '8801234567897',
      category: 'Groceries & Consumables',
      supplier: 'Global AgriFoods Inc',
      purchase_price: 3.20,
      selling_price: 6.50,
      current_stock: 0,
      minimum_stock: 15,
      expiry_date: '2026-11-15',
      image_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300'
    },
    {
      name: 'Heavy Duty Power Strip & Surge Protector',
      sku: 'IND-PWR-030',
      barcode: '8801234567898',
      category: 'Industrial & Hardware',
      supplier: 'Nexus Hardware Supplies',
      purchase_price: 12.00,
      selling_price: 24.99,
      current_stock: 35,
      minimum_stock: 10,
      expiry_date: null,
      image_url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=300'
    }
  ];

  const prodIds = [];
  for (const p of products) {
    const res = await db.run(
      `INSERT INTO products 
       (name, sku, barcode, category_id, supplier_id, purchase_price, selling_price, current_stock, minimum_stock, expiry_date, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        p.name,
        p.sku,
        p.barcode,
        catMap[p.category],
        supMap[p.supplier],
        p.purchase_price,
        p.selling_price,
        p.current_stock,
        p.minimum_stock,
        p.expiry_date,
        p.image_url
      ]
    );
    prodIds.push(res.lastID);
  }

  // 5. Seed Historical Sales (for analytics & AI training)
  const sampleSales = [
    {
      invoice: 'INV-2026-001',
      customer: 'Acme Corp',
      email: 'procurement@acme.com',
      total: 5137.98,
      profit: 877.98,
      discount: 50,
      tax: 250,
      payment: 'Credit Card',
      items: JSON.stringify([{ product_id: prodIds[0], name: 'MacBook Pro 16" M3 Max', qty: 2, price: 2499.00 }]),
      created: '2026-07-20 10:15:00'
    },
    {
      invoice: 'INV-2026-002',
      customer: 'Starlight Tech Solutions',
      email: 'billing@starlight.io',
      total: 839.88,
      profit: 419.88,
      discount: 0,
      tax: 40,
      payment: 'Bank Transfer',
      items: JSON.stringify([{ product_id: prodIds[1], name: 'Wireless Ergonomic Mouse', qty: 12, price: 69.99 }]),
      created: '2026-07-21 14:30:00'
    },
    {
      invoice: 'INV-2026-003',
      customer: 'Metro Logistics LLC',
      email: 'info@metrologistics.com',
      total: 1292.50,
      profit: 525.00,
      discount: 20,
      tax: 62.50,
      payment: 'Credit Card',
      items: JSON.stringify([
        { product_id: prodIds[4], name: 'A4 Printing Paper (5 Reams)', qty: 10, price: 32.00 },
        { product_id: prodIds[5], name: 'Premium Basmati Rice (10 kg)', qty: 40, price: 24.50 }
      ]),
      created: '2026-07-22 09:45:00'
    }
  ];

  for (const s of sampleSales) {
    await db.run(
      `INSERT INTO sales (invoice_number, customer_name, customer_email, total_amount, discount, tax, net_profit, payment_method, items_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [s.invoice, s.customer, s.email, s.total, s.discount, s.tax, s.profit, s.payment, s.items, s.created]
    );
  }

  // 6. Seed Notifications
  const notifications = [
    { title: 'Low Stock Alert', message: 'Wireless Ergonomic Mouse stock (4) is below threshold (15).', type: 'LOW_STOCK', is_read: 0 },
    { title: 'Out of Stock Alert', message: 'Organic Whole Grain Oats is completely out of stock!', type: 'OUT_OF_STOCK', is_read: 0 },
    { title: 'AI Prediction Ready', message: 'Restock models recommend placing purchase order for Gel Ballpoint Pens.', type: 'AI_PREDICTION', is_read: 0 },
    { title: 'New Sale Recorded', message: 'Invoice #INV-2026-003 generated for Metro Logistics LLC ($1,292.50).', type: 'NEW_SALES', is_read: 1 }
  ];

  for (const n of notifications) {
    await db.run(
      `INSERT INTO notifications (title, message, type, is_read) VALUES (?, ?, ?, ?)`,
      [n.title, n.message, n.type, n.is_read]
    );
  }

  // 7. Seed Activity Logs
  const activityLogs = [
    { user: 'Sarah Jenkins', action: 'User Login', module: 'Auth', details: 'Admin logged in from IP 192.168.1.45' },
    { user: 'Alex Rivera', action: 'Stock Out', module: 'Inventory', details: 'Deducted 12 units of Wireless Ergonomic Mouse for Sale #INV-2026-002' },
    { user: 'Sarah Jenkins', action: 'Predict Restock', module: 'AI Prediction', details: 'Ran AI Random Forest classifier for stock health analysis' }
  ];

  for (const a of activityLogs) {
    await db.run(
      `INSERT INTO activity_logs (user_name, action, module, details) VALUES (?, ?, ?, ?)`,
      [a.user, a.action, a.module, a.details]
    );
  }

  console.log('✅ Enterprise Inventory Database Seeded Successfully!');
}

if (require.main === module) {
  seed().catch(err => {
    console.error('❌ Error seeding database:', err);
    process.exit(1);
  });
}

module.exports = seed;

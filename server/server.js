const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const path = require('path');
const { exec } = require('child_process');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Parsing Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());

// Verify / Train ML models automatically if missing
const trainScriptPath = path.join(__dirname, 'ml', 'train_model.py');
const restockModelPath = path.join(__dirname, 'ml', 'models', 'restock_model.joblib');
const fs = require('fs');

if (!fs.existsSync(restockModelPath)) {
  console.log('[SERVER] ML Models missing. Initiating automatic Python model training...');
  exec(`python "${trainScriptPath}"`, (err, stdout, stderr) => {
    if (err) {
      console.error('[SERVER] Auto ML model training error:', stderr);
    } else {
      console.log('[SERVER] Auto ML model training completed successfully!');
    }
  });
}

// Routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const aiRoutes = require('./routes/aiRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const reportRoutes = require('./routes/reportRoutes');

// Mount under /api prefix
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api', dashboardRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/reports', reportRoutes);

// Direct top-level endpoint aliases required by Requirement #17
const productController = require('./controllers/productController');
const aiController = require('./controllers/aiController');
const dashboardController = require('./controllers/dashboardController');
const reportController = require('./controllers/reportController');

app.get('/products', productController.getProducts);
app.post('/products', productController.createProduct);
app.put('/products/:id', productController.updateProduct);
app.delete('/products/:id', productController.deleteProduct);

app.post('/ai/predict', aiController.predictRestock);
app.post('/aiPrediction', aiController.predictRestock);
app.get('/forecast', aiController.getForecast);
app.get('/dashboard', dashboardController.getDashboardData);
app.get('/analytics', dashboardController.getAnalytics);
app.get('/reports/pdf', reportController.exportPDF);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'UP',
    message: 'AI Inventory Management System API Server Online (Pure CSV + JSON Mode)',
    database: 'CSV & JSON File Engine (No SQL)'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 AI Inventory Server running on port ${PORT}`);
  console.log(`📊 Primary Dataset: ${path.join(__dirname, 'ml', 'dataset', 'inventory_dataset.csv')}`);
});

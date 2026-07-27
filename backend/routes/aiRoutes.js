const express = require('express');
const router = express.Router();
const {
  predictRestock,
  forecastSales,
  getHealthScore,
  getInsights,
  aiChat
} = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/predict-restock', protect, predictRestock);
router.post('/forecast-sales', protect, forecastSales);
router.get('/health-score', protect, getHealthScore);
router.get('/insights', protect, getInsights);
router.post('/ai-chat', protect, aiChat);

module.exports = router;

const express = require('express');
const router = express.Router();
const { createSale, getSales, getSalesAnalytics } = require('../controllers/salesController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, getSales);
router.get('/analytics', protect, getSalesAnalytics);
router.post('/', protect, authorize('Admin', 'Manager'), createSale);

module.exports = router;

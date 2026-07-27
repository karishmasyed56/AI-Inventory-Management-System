const express = require('express');
const router = express.Router();
const { getInventoryReport, getSalesReport } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.get('/inventory', protect, getInventoryReport);
router.get('/sales', protect, getSalesReport);

module.exports = router;

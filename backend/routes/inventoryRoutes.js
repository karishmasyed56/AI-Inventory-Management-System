const express = require('express');
const router = express.Router();
const { adjustStock, getInventoryLogs, getActivityLogs } = require('../controllers/inventoryController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/adjust', protect, authorize('Admin', 'Manager'), adjustStock);
router.get('/logs', protect, getInventoryLogs);
router.get('/activity-logs', protect, getActivityLogs);

module.exports = router;

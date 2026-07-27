const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');

router.post('/stock-in', inventoryController.stockIn);
router.post('/stock-out', inventoryController.stockOut);
router.get('/logs', inventoryController.getInventoryLogs);

module.exports = router;

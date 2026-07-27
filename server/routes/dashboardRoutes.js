const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

router.get('/dashboard', dashboardController.getDashboardData);
router.get('/analytics', dashboardController.getAnalytics);
router.get('/notifications', dashboardController.getNotifications);
router.get('/activity', dashboardController.getActivityLogs);

module.exports = router;

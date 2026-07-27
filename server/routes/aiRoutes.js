const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

router.post('/predict', aiController.predictRestock);
router.get('/forecast', aiController.getForecast);

module.exports = router;

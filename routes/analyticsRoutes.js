const express = require('express');
const router = express.Router();
const { getFarmerAnalytics } = require('../controllers/analyticsController');
const { protect, farmer } = require('../middleware/authMiddleware');

router.get('/farmer', protect, farmer, getFarmerAnalytics);

module.exports = router;

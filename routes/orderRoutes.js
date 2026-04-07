const express = require('express');
const router = express.Router();
const { placeOrder, getConsumerOrders, getFarmerOrders, updateOrderStatus } = require('../controllers/orderController');
const { protect, farmer, consumer } = require('../middleware/authMiddleware');

router.post('/', protect, consumer, placeOrder);
router.get('/consumer', protect, consumer, getConsumerOrders);
router.get('/farmer', protect, farmer, getFarmerOrders);
router.put('/:id/status', protect, farmer, updateOrderStatus);

module.exports = router;

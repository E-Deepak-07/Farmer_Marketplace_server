const express = require('express');
const router = express.Router();
const { createReserve, releaseReserve } = require('../controllers/reserveController');
const { protect, consumer } = require('../middleware/authMiddleware');

router.post('/', protect, consumer, createReserve);
router.delete('/:product_id', protect, consumer, releaseReserve);

module.exports = router;

const express = require('express');
const router = express.Router();
const { getPickupPoints, getAvailableSlots, reserveSlot, getAllCities } = require('../controllers/pickupController');
const { protect } = require('../middleware/authMiddleware');

router.get('/all-cities', protect, getAllCities);
router.get('/', protect, getPickupPoints);
router.get('/:id/slots', protect, getAvailableSlots);
router.post('/:id/reserve', protect, reserveSlot);

module.exports = router;

const PickupPoint = require('../models/PickupPoint');

// @desc    Get all pickup points covering a city
// @route   GET /api/pickup?city=XXXXX
const getPickupPoints = async (req, res) => {
    try {
        const { city } = req.query;
        let query = {};
        if (city) {
            query.city_coverage = { $regex: new RegExp(`^${city}$`, 'i') }; // Case insensitive match on city_coverage array
            // Alternatively if they just use `city` field:
            // query.$or = [{city: { $regex: new RegExp(`^${city}$`, 'i') }}, {city_coverage: { $regex: new RegExp(`^${city}$`, 'i') }}];
            // But let's check basic city if city_coverage falls back
        }
        if (city) {
            query.$or = [
                { city_coverage: { $regex: new RegExp(`^${city}$`, 'i') } },
                { city: { $regex: new RegExp(`^${city}$`, 'i') } }
            ];
        }
        const points = await PickupPoint.find(query);
        res.json(points);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all unique active cities from pickup points
// @route   GET /api/pickup/all-cities
const getAllCities = async (req, res) => {
    try {
        const coverageArr = await PickupPoint.distinct('city_coverage');
        const exactCities = await PickupPoint.distinct('city');
        const combined = [...new Set([...coverageArr, ...exactCities].filter(c => c && c !== 'Default City'))];
        res.json(combined.sort());
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Return available slots for a pickup point
// @route   GET /api/pickup/:id/slots?date=YYYY-MM-DD
const getAvailableSlots = async (req, res) => {
    try {
        const { date } = req.query; 
        const point = await PickupPoint.findById(req.params.id);
        if (!point) return res.status(404).json({ message: 'Pickup point not found' });
        
        const availableSlots = point.slots.filter(s => s.booked_count < s.max_capacity);
        res.json(availableSlots);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reserve a slot
// @route   POST /api/pickup/:id/reserve
const reserveSlot = async (req, res) => {
    try {
        const { slot_id } = req.body; 
        
        const point = await PickupPoint.findOne({ _id: req.params.id });
        if (!point) return res.status(404).json({ message: 'Pickup point not found' });

        const slot = point.slots.id(slot_id);
        if (!slot) return res.status(404).json({ message: 'Slot not found' });

        if (slot.booked_count >= slot.max_capacity) {
             return res.status(400).json({ message: 'Slot is at full capacity' });
        }

        slot.booked_count += 1;
        await point.save();

        res.json(point);
    } catch (error) {
         res.status(500).json({ message: error.message });
    }
}

module.exports = { getPickupPoints, getAvailableSlots, reserveSlot, getAllCities };

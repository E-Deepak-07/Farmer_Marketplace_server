const mongoose = require('mongoose');

const pickupSchema = new mongoose.Schema({
    name: { type: String, required: true },
    address: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    city: { type: String, required: true, default: 'Default City' },
    city_coverage: [{ type: String }],
    operating_days: [{ type: String }],
    slots: [{
        start_time: String,
        end_time: String,
        max_capacity: Number,
        booked_count: { type: Number, default: 0 }
    }]
}, {
    timestamps: true
});

const PickupPoint = mongoose.model('PickupPoint', pickupSchema);
module.exports = PickupPoint;

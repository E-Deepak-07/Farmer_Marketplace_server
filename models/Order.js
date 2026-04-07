const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    consumer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    farmer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [{
        product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        quantity: Number,
        price_per_unit: Number,
        unit: String,
        image: String
    }],
    total_amount: { type: Number, required: true },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'ready', 'completed', 'cancelled'],
        default: 'pending'
    },
    pickup_point_id: { type: mongoose.Schema.Types.ObjectId, ref: 'PickupPoint' },
    pickup_slot: {
        date: String,
        start_time: String,
        end_time: String
    }
}, {
    timestamps: true
});

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;

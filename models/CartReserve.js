const mongoose = require('mongoose');

const reserveSchema = new mongoose.Schema({
    product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    consumer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    quantity: { type: Number, required: true },
    expires_at: { type: Date, required: true }
}, {
    timestamps: true
});

const CartReserve = mongoose.model('CartReserve', reserveSchema);
module.exports = CartReserve;

const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    farmer_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    name: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: ['Vegetables', 'Fruits', 'Grains', 'Dairy', 'Other'],
        required: true
    },
    price_per_unit: {
        type: Number,
        required: true
    },
    unit: {
        type: String,
        enum: ['kg', 'dozen', 'piece', 'litre'],
        required: true
    },
    quantity_available: {
        type: Number,
        required: true
    },
    harvest_date: {
        type: Date,
        required: true
    },
    images: [{
        type: String
    }],
    is_active: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Product = mongoose.model('Product', productSchema);
module.exports = Product;

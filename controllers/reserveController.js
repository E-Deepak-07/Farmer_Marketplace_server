const CartReserve = require('../models/CartReserve');
const Product = require('../models/Product');

// @desc    Soft-reserve product quantity
// @route   POST /api/reserve
// @access  Private/Consumer
const createReserve = async (req, res) => {
    try {
        const { product_id, quantity } = req.body;
        
        const product = await Product.findById(product_id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        
        // Sum all active reserves
        const activeReserves = await CartReserve.find({ product_id });
        const reservedTotal = activeReserves.reduce((acc, r) => acc + r.quantity, 0);
        
        const availableNow = product.quantity_available - reservedTotal;
        
        if (availableNow < quantity) {
            return res.status(400).json({ message: `Insufficient stock. Only ${availableNow > 0 ? availableNow : 0} units left.` });
        }
        
        // Create Reserve
        const expires_at = new Date();
        expires_at.setMinutes(expires_at.getMinutes() + 15);
        
        const reserve = new CartReserve({
            product_id,
            consumer_id: req.user._id,
            quantity,
            expires_at
        });
        
        await reserve.save();
        res.status(201).json(reserve);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Release soft reserve
// @route   DELETE /api/reserve/:product_id
// @access  Private/Consumer
const releaseReserve = async (req, res) => {
    try {
        const { product_id } = req.params;
        await CartReserve.deleteMany({ product_id, consumer_id: req.user._id });
        res.json({ message: 'Reserve released' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createReserve, releaseReserve };

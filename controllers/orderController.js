const Order = require('../models/Order');
const Product = require('../models/Product');
const PickupPoint = require('../models/PickupPoint');
const User = require('../models/User');
const { sendOrderConfirmationToFarmer, sendOrderConfirmedToConsumer, sendOrderReadyToConsumer } = require('../utils/notificationService');

// @desc    Place a new order
// @route   POST /api/orders
// @access  Private/Consumer
const placeOrder = async (req, res) => {
    const { items, pickup_point_id, pickup_slot } = req.body;
    
    // Group by farmer_id
    const itemsByFarmer = items.reduce((acc, item) => {
        if(!acc[item.farmer_id]) acc[item.farmer_id] = { items: [], total: 0 };
        acc[item.farmer_id].items.push(item);
        acc[item.farmer_id].total += (item.price_per_unit * item.quantity);
        return acc;
    }, {});

    const session = await mongoose.startSession();
    session.startTransaction();
    
    try {
        const createdOrders = [];
        
        for (const [farmer_id, data] of Object.entries(itemsByFarmer)) {
            // Validate and decrement
            for (const item of data.items) {
                const product = await Product.findById(item.product_id).session(session);
                if (!product || product.quantity_available < item.quantity) {
                    throw new Error(`Insufficient quantity for ${item.name}`);
                }
                product.quantity_available -= item.quantity;
                await product.save({ session });
            }

            // Book slot for this specific order pickup interaction
            const point = await PickupPoint.findById(pickup_point_id).session(session);
            const slot = point.slots.find(s => s.start_time === pickup_slot.start_time && s.end_time === pickup_slot.end_time);
            if (!slot || slot.booked_count >= slot.max_capacity) {
                throw new Error(`Time slot is full`);
            }
            slot.booked_count += 1;
            await point.save({ session });

            const order = new Order({
                consumer_id: req.user._id,
                farmer_id,
                items: data.items,
                total_amount: data.total,
                pickup_point_id,
                pickup_slot
            });
            const savedOrder = await order.save({ session });
            createdOrders.push(savedOrder);
            
            // Fire and forget notification
            const farmer = await User.findById(farmer_id);
            if (farmer) sendOrderConfirmationToFarmer(savedOrder, farmer);
        }

        await session.commitTransaction();
        session.endSession();

        res.status(201).json(createdOrders);
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get consumer's orders
// @route   GET /api/orders/consumer
// @access  Private/Consumer
const getConsumerOrders = async (req, res) => {
    try {
        const orders = await Order.find({ consumer_id: req.user._id })
            .populate('farmer_id', 'name phone')
            .populate('pickup_point_id', 'name address')
            .sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get farmer's orders
// @route   GET /api/orders/farmer
// @access  Private/Farmer
const getFarmerOrders = async (req, res) => {
    try {
        const orders = await Order.find({ farmer_id: req.user._id })
            .populate('consumer_id', 'name phone')
            .populate('pickup_point_id', 'name address')
            .sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Farmer
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.id);

        if (!order) return res.status(404).json({ message: 'Order not found' });
        if (order.farmer_id.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        order.status = status;
        const updatedOrder = await order.save();
        
        // Notify consumer
        if (status === 'confirmed' || status === 'ready') {
            const consumer = await User.findById(order.consumer_id);
            if (consumer) {
                if (status === 'confirmed') sendOrderConfirmedToConsumer(updatedOrder, consumer);
                if (status === 'ready') sendOrderReadyToConsumer(updatedOrder, consumer);
            }
        }
        
        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    placeOrder,
    getConsumerOrders,
    getFarmerOrders,
    updateOrderStatus
};

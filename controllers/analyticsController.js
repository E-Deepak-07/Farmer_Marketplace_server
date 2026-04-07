const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Get dashboard analytics for farmer
// @route   GET /api/analytics/farmer
// @access  Private/Farmer
const getFarmerAnalytics = async (req, res) => {
    try {
        const farmerId = req.user._id;

        const activeListings = await Product.countDocuments({ farmer_id: farmerId, is_active: true });
        
        const orders = await Order.find({ farmer_id: farmerId });
        const totalEarnings = orders.reduce((acc, order) => acc + order.total_amount, 0);

        // Daily orders chart data (last 7 days logic)
        const dailyChartData = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            
            const ordersOnDate = orders.filter(o => o.createdAt.toISOString().startsWith(dateStr));
            dailyChartData.push({
                name: dateStr,
                orders: ordersOnDate.length,
                revenue: ordersOnDate.reduce((acc, order) => acc + order.total_amount, 0)
            });
        }

        res.json({
            activeListings,
            totalOrders: orders.length,
            totalEarnings,
            dailyChartData
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getFarmerAnalytics };

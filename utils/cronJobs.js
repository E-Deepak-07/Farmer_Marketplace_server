const cron = require('node-cron');
const CartReserve = require('../models/CartReserve');
const Order = require('../models/Order');
const { sendPickupReminderToConsumer } = require('./notificationService');

const initCronJobs = () => {
    // Run every 5 minutes to clear expired cart reserves
    cron.schedule('*/5 * * * *', async () => {
        try {
            const now = new Date();
            const result = await CartReserve.deleteMany({ expires_at: { $lt: now } });
            if (result.deletedCount > 0) {
                console.log(`Cron: Cleared ${result.deletedCount} expired cart reserves.`);
            }
        } catch (error) {
            console.error('Error running reserve cron job:', error);
        }
    });

    // Run every hour for pickup reminders
    cron.schedule('0 * * * *', async () => {
        try {
            const now = new Date();
            const todayStr = now.toISOString().split('T')[0];
            const orders = await Order.find({ 
                status: 'ready',
                "pickup_slot.date": todayStr
            }).populate('consumer_id');

            for (const order of orders) {
                const startHours = parseInt(order.pickup_slot.start_time.split(':')[0]);
                const currentHours = now.getHours();
                if (startHours - currentHours === 1) {
                    await sendPickupReminderToConsumer(order, order.consumer_id);
                }
            }
        } catch (error) {
            console.error('Error running hourly pickup cron job:', error);
        }
    });
};

module.exports = initCronJobs;

const nodemailer = require('nodemailer');
const Notification = require('../models/Notification');

const transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
        user: process.env.EMAIL_USER || 'test@ethereal.email',
        pass: process.env.EMAIL_PASS || 'test'
    }
});

const sendEmail = async (to, subject, text) => {
    try {
        console.log(`[Email Mock] Sending to ${to}: ${subject}`);
    } catch (error) {
        console.error('Email send failed', error);
    }
};

const createInAppNotification = async (user_id, message) => {
    try {
        await Notification.create({ user_id, message });
    } catch (error) {
        console.error('Notification creation failed', error);
    }
}

const sendOrderConfirmationToFarmer = async (order, farmer) => {
    const msg = `You have a new order: #${order._id.toString().substring(18).toUpperCase()}`;
    await sendEmail(farmer.email, "New Order Received", msg);
    await createInAppNotification(farmer._id, msg);
};

const sendOrderConfirmedToConsumer = async (order, consumer) => {
    const msg = `Your order #${order._id.toString().substring(18).toUpperCase()} has been confirmed!`;
    await sendEmail(consumer.email, "Order Confirmed", msg);
    await createInAppNotification(consumer._id, msg);
};

const sendOrderReadyToConsumer = async (order, consumer) => {
    const msg = `Your order #${order._id.toString().substring(18).toUpperCase()} is ready for pickup!`;
    await sendEmail(consumer.email, "Order Ready for Pickup", msg);
    await createInAppNotification(consumer._id, msg);
};

const sendPickupReminderToConsumer = async (order, consumer) => {
    const msg = `Reminder: Your pickup is within 1 hour for order #${order._id.toString().substring(18).toUpperCase()}`;
    await sendEmail(consumer.email, "Pickup Reminder", msg);
    await createInAppNotification(consumer._id, msg);
};

module.exports = {
    sendOrderConfirmationToFarmer,
    sendOrderConfirmedToConsumer,
    sendOrderReadyToConsumer,
    sendPickupReminderToConsumer,
    createInAppNotification
};

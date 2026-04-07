const mongoose = require('mongoose');
const dotenv = require('dotenv');
const PickupPoint = require('./models/PickupPoint');
dotenv.config();

const connectDB = require('./config/db');
connectDB();

const samplePoints = [
    {
        name: "Central Farmers Hub",
        address: "123 Central Ave, Farmville",
        lat: 12.9716, lng: 77.5946,
        pincode: "560001",
        pincode_coverage: ["560001", "560002", "560003"],
        operating_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        slots: [
            { start_time: "08:00", end_time: "10:00", max_capacity: 20 },
            { start_time: "10:00", end_time: "12:00", max_capacity: 20 },
            { start_time: "16:00", end_time: "18:00", max_capacity: 20 }
        ]
    },
    {
        name: "North Fresh Point",
        address: "45 North Street",
        lat: 13.0, lng: 77.6,
        pincode: "560002",
        pincode_coverage: ["560001", "560002"],
        operating_days: ["Mon", "Wed", "Fri"],
        slots: [
            { start_time: "09:00", end_time: "11:00", max_capacity: 10 },
            { start_time: "11:00", end_time: "13:00", max_capacity: 10 }
        ]
    }
];

const seedData = async () => {
    try {
        await PickupPoint.deleteMany();
        await PickupPoint.insertMany(samplePoints);
        console.log("Data seeded successfully!");
        process.exit();
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
};

seedData();

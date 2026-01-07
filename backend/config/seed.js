const User = require('../models/User');
const Settings = require('../models/Settings');
const Shift = require('../models/Shift');
const bcrypt = require('bcryptjs');

const seedAdmin = async () => {
    try {
        // Check if admin exists
        const adminExists = await User.findOne({ role: 'admin' });
        if (!adminExists) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', salt);

            await User.create({
                name: 'Admin',
                email: process.env.ADMIN_EMAIL || 'admin@library.com',
                password: hashedPassword,
                role: 'admin',
                phone: '0000000000'
            });
            console.log('Default admin created');
        }

        // Seed default settings
        const settings = [
            { key: 'maxBooksPerStudent', value: 2 },
            { key: 'borrowDurationDays', value: 14 },
            { key: 'finePerDay', value: 5 },
            { key: 'renewalAllowed', value: true },
            { key: 'maxRenewals', value: 1 }
        ];

        for (const setting of settings) {
            await Settings.findOneAndUpdate(
                { key: setting.key },
                { value: setting.value },
                { upsert: true }
            );
        }

        // Seed default shifts
        const shifts = [
            { name: 'Morning', startTime: '06:00', endTime: '10:00' },
            { name: 'Afternoon', startTime: '10:00', endTime: '14:00' },
            { name: 'Evening', startTime: '14:00', endTime: '18:00' },
            { name: 'Night', startTime: '18:00', endTime: '22:00' }
        ];

        for (const shift of shifts) {
            const exists = await Shift.findOne({ name: shift.name });
            if (!exists) {
                await Shift.create({ ...shift, isActive: true });
            }
        }
        console.log('Default data seeded');
    } catch (error) {
        console.error('Seed error:', error);
    }
};

module.exports = seedAdmin;

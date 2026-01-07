const express = require('express');
const router = express.Router();
const Settings = require('../models/Settings');
const { protect, adminOnly } = require('../middleware/auth.middleware');

// @route   GET /api/settings
// @desc    Get all settings
// @access  Private/Admin
router.get('/', protect, adminOnly, async (req, res) => {
    try {
        const settings = await Settings.find();

        // Convert to key-value object
        const settingsObj = {};
        settings.forEach(s => {
            settingsObj[s.key] = s.value;
        });

        res.json({ success: true, data: settingsObj });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/settings/public
// @desc    Get public settings
// @access  Private
router.get('/public', protect, async (req, res) => {
    try {
        const publicKeys = ['maxBooksPerStudent', 'borrowDurationDays', 'finePerDay', 'renewalAllowed'];
        const settings = await Settings.find({ key: { $in: publicKeys } });

        const settingsObj = {};
        settings.forEach(s => {
            settingsObj[s.key] = s.value;
        });

        res.json({ success: true, data: settingsObj });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/settings
// @desc    Update settings
// @access  Private/Admin
router.put('/', protect, adminOnly, async (req, res) => {
    try {
        const updates = req.body;

        for (const [key, value] of Object.entries(updates)) {
            await Settings.findOneAndUpdate(
                { key },
                { value },
                { upsert: true, new: true }
            );
        }

        const settings = await Settings.find();
        const settingsObj = {};
        settings.forEach(s => {
            settingsObj[s.key] = s.value;
        });

        res.json({ success: true, data: settingsObj });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;

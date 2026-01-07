const express = require('express');
const router = express.Router();
const Shift = require('../models/Shift');
const { protect, adminOnly } = require('../middleware/auth.middleware');

// @route   GET /api/shifts
// @desc    Get all shifts
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const shifts = await Shift.find({ isActive: true }).sort('startTime');
        res.json({ success: true, count: shifts.length, data: shifts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/shifts
// @desc    Create a shift
// @access  Private/Admin
router.post('/', protect, adminOnly, async (req, res) => {
    try {
        const { name, startTime, endTime } = req.body;
        const shift = await Shift.create({ name, startTime, endTime });
        res.status(201).json({ success: true, data: shift });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/shifts/:id
// @desc    Update a shift
// @access  Private/Admin
router.put('/:id', protect, adminOnly, async (req, res) => {
    try {
        const shift = await Shift.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!shift) {
            return res.status(404).json({ success: false, message: 'Shift not found' });
        }

        res.json({ success: true, data: shift });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   DELETE /api/shifts/:id
// @desc    Delete a shift
// @access  Private/Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
    try {
        const shift = await Shift.findByIdAndDelete(req.params.id);
        if (!shift) {
            return res.status(404).json({ success: false, message: 'Shift not found' });
        }
        res.json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;

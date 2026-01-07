const express = require('express');
const router = express.Router();
const Seat = require('../models/Seat');
const Allocation = require('../models/Allocation');
const { protect, adminOnly } = require('../middleware/auth.middleware');

// @route   GET /api/seats
// @desc    Get all seats
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const seats = await Seat.find({ isActive: true }).sort('seatNumber');
        res.json({ success: true, count: seats.length, data: seats });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/seats
// @desc    Create a seat
// @access  Private/Admin
router.post('/', protect, adminOnly, async (req, res) => {
    try {
        const { seatNumber, description } = req.body;

        const exists = await Seat.findOne({ seatNumber });
        if (exists) {
            return res.status(400).json({ success: false, message: 'Seat number already exists' });
        }

        const seat = await Seat.create({ seatNumber, description });
        res.status(201).json({ success: true, data: seat });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/seats/bulk
// @desc    Create multiple seats
// @access  Private/Admin
router.post('/bulk', protect, adminOnly, async (req, res) => {
    try {
        const { prefix, start, end } = req.body;
        const seats = [];

        for (let i = start; i <= end; i++) {
            const seatNumber = `${prefix}${String(i).padStart(2, '0')}`;
            const exists = await Seat.findOne({ seatNumber });
            if (!exists) {
                seats.push({ seatNumber });
            }
        }

        if (seats.length === 0) {
            return res.status(400).json({ success: false, message: 'All seats already exist' });
        }

        const created = await Seat.insertMany(seats);
        res.status(201).json({ success: true, count: created.length, data: created });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/seats/:id
// @desc    Update a seat
// @access  Private/Admin
router.put('/:id', protect, adminOnly, async (req, res) => {
    try {
        const seat = await Seat.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!seat) {
            return res.status(404).json({ success: false, message: 'Seat not found' });
        }

        res.json({ success: true, data: seat });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   DELETE /api/seats/:id
// @desc    Delete a seat
// @access  Private/Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
    try {
        // Check if seat has active allocations
        const hasAllocations = await Allocation.findOne({
            seat: req.params.id,
            status: 'active'
        });

        if (hasAllocations) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete seat with active allocations'
            });
        }

        const seat = await Seat.findByIdAndDelete(req.params.id);
        if (!seat) {
            return res.status(404).json({ success: false, message: 'Seat not found' });
        }

        res.json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;

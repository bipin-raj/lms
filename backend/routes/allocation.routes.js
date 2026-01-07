const express = require('express');
const router = express.Router();
const Allocation = require('../models/Allocation');
const Seat = require('../models/Seat');
const Shift = require('../models/Shift');
const { protect, adminOnly } = require('../middleware/auth.middleware');

// @route   GET /api/allocations
// @desc    Get all allocations
// @access  Private/Admin
router.get('/', protect, adminOnly, async (req, res) => {
    try {
        const { status, shift } = req.query;
        const query = {};

        if (status) query.status = status;
        if (shift) query.shift = shift;

        const allocations = await Allocation.find(query)
            .populate('student', 'name email studentId phone')
            .populate('seat', 'seatNumber')
            .populate('shift', 'name startTime endTime')
            .sort('-createdAt');

        res.json({ success: true, count: allocations.length, data: allocations });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/allocations/my
// @desc    Get current user's allocations
// @access  Private
router.get('/my', protect, async (req, res) => {
    try {
        const allocations = await Allocation.find({ student: req.user._id })
            .populate('seat', 'seatNumber')
            .populate('shift', 'name startTime endTime')
            .sort('-createdAt');

        res.json({ success: true, count: allocations.length, data: allocations });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/allocations/availability
// @desc    Get available seats for a shift
// @access  Private
router.get('/availability', protect, async (req, res) => {
    try {
        const { shiftId, date } = req.query;

        if (!shiftId) {
            return res.status(400).json({ success: false, message: 'Shift ID is required' });
        }

        const targetDate = date ? new Date(date) : new Date();

        // Get all active seats
        const allSeats = await Seat.find({ isActive: true });

        // Get allocated seats for this shift on this date
        const allocatedSeats = await Allocation.find({
            shift: shiftId,
            status: 'active',
            startDate: { $lte: targetDate },
            endDate: { $gte: targetDate }
        }).select('seat');

        const allocatedSeatIds = allocatedSeats.map(a => a.seat.toString());

        const availability = allSeats.map(seat => ({
            ...seat.toObject(),
            isAvailable: !allocatedSeatIds.includes(seat._id.toString())
        }));

        const available = availability.filter(s => s.isAvailable).length;
        const occupied = availability.filter(s => !s.isAvailable).length;

        res.json({
            success: true,
            data: {
                seats: availability,
                summary: { total: allSeats.length, available, occupied }
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/allocations
// @desc    Create allocation
// @access  Private/Admin
router.post('/', protect, adminOnly, async (req, res) => {
    try {
        const { studentId, seatId, shiftId, startDate, endDate } = req.body;

        // Check if seat is available for this shift
        const existingAllocation = await Allocation.findOne({
            seat: seatId,
            shift: shiftId,
            status: 'active',
            $or: [
                { startDate: { $lte: new Date(endDate) }, endDate: { $gte: new Date(startDate) } }
            ]
        });

        if (existingAllocation) {
            return res.status(400).json({
                success: false,
                message: 'Seat is already allocated for this shift during the selected period'
            });
        }

        const allocation = await Allocation.create({
            student: studentId,
            seat: seatId,
            shift: shiftId,
            startDate: new Date(startDate),
            endDate: new Date(endDate)
        });

        const populated = await Allocation.findById(allocation._id)
            .populate('student', 'name email studentId')
            .populate('seat', 'seatNumber')
            .populate('shift', 'name startTime endTime');

        res.status(201).json({ success: true, data: populated });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/allocations/:id/cancel
// @desc    Cancel allocation
// @access  Private/Admin
router.put('/:id/cancel', protect, adminOnly, async (req, res) => {
    try {
        const allocation = await Allocation.findByIdAndUpdate(
            req.params.id,
            { status: 'cancelled' },
            { new: true }
        ).populate('student seat shift');

        if (!allocation) {
            return res.status(404).json({ success: false, message: 'Allocation not found' });
        }

        res.json({ success: true, data: allocation });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;

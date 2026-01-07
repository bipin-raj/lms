const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/User');
const Allocation = require('../models/Allocation');
const BorrowRecord = require('../models/BorrowRecord');
const { protect, adminOnly } = require('../middleware/auth.middleware');
const { sendWelcomeEmail } = require('../utils/email');

// Generate random password
const generatePassword = () => {
    return crypto.randomBytes(4).toString('hex') + '@Lib'; // e.g., "a1b2c3d4@Lib"
};

// @route   POST /api/students
// @desc    Create student by admin (sends credentials via email)
// @access  Private/Admin
router.post('/', protect, adminOnly, async (req, res) => {
    try {
        const { name, email, phone, address } = req.body;

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }

        // Generate random password
        const plainPassword = generatePassword();

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(plainPassword, salt);

        // Create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            phone,
            address,
            role: 'student'
        });

        // Send welcome email with credentials
        const emailResult = await sendWelcomeEmail(email, name, plainPassword, user.studentId);

        res.status(201).json({
            success: true,
            data: user,
            emailSent: emailResult.success,
            message: emailResult.success
                ? 'Student created and credentials sent via email'
                : 'Student created but email failed to send. Password: ' + plainPassword
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/students
// @desc    Get all students (admin)
// @access  Private/Admin
router.get('/', protect, adminOnly, async (req, res) => {
    try {
        const students = await User.find({ role: 'student' }).sort('-createdAt');
        res.json({ success: true, count: students.length, data: students });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/students/me
// @desc    Get current student profile
// @access  Private
router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        // Get active allocations
        const allocations = await Allocation.find({
            student: req.user._id,
            status: 'active'
        }).populate('seat shift');

        // Get active borrows
        const borrows = await BorrowRecord.find({
            student: req.user._id,
            status: { $in: ['requested', 'issued', 'overdue'] }
        }).populate('book');

        res.json({
            success: true,
            data: {
                user,
                allocations,
                borrows
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/students/:id
// @desc    Update student
// @access  Private/Admin
router.put('/:id', protect, adminOnly, async (req, res) => {
    try {
        const { name, phone, address, isActive } = req.body;

        const student = await User.findByIdAndUpdate(
            req.params.id,
            { name, phone, address, isActive },
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        res.json({ success: true, data: student });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/students/:id
// @desc    Get single student
// @access  Private/Admin
router.get('/:id', protect, adminOnly, async (req, res) => {
    try {
        const student = await User.findById(req.params.id);

        if (!student || student.role !== 'student') {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        const allocations = await Allocation.find({ student: req.params.id }).populate('seat shift');
        const borrows = await BorrowRecord.find({ student: req.params.id }).populate('book');

        res.json({
            success: true,
            data: {
                student,
                allocations,
                borrows
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;

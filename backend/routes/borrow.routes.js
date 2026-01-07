const express = require('express');
const router = express.Router();
const BorrowRecord = require('../models/BorrowRecord');
const Book = require('../models/Book');
const Settings = require('../models/Settings');
const { protect, adminOnly, studentOnly } = require('../middleware/auth.middleware');

// Helper to get setting value
const getSetting = async (key, defaultValue) => {
    const setting = await Settings.findOne({ key });
    return setting ? setting.value : defaultValue;
};

// @route   GET /api/borrow/my-books
// @desc    Get current student's borrowed books
// @access  Private/Student
router.get('/my-books', protect, async (req, res) => {
    try {
        const records = await BorrowRecord.find({ student: req.user._id })
            .populate('book')
            .sort('-createdAt');

        // Update overdue status
        const finePerDay = await getSetting('finePerDay', 5);
        const now = new Date();

        for (const record of records) {
            if (record.status === 'issued' && record.dueDate < now) {
                record.status = 'overdue';
                const daysOverdue = Math.ceil((now - record.dueDate) / (1000 * 60 * 60 * 24));
                record.fineAmount = daysOverdue * finePerDay;
                await record.save();
            }
        }

        res.json({ success: true, count: records.length, data: records });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/borrow/request/:bookId
// @desc    Request to borrow a book
// @access  Private/Student
router.post('/request/:bookId', protect, studentOnly, async (req, res) => {
    try {
        const book = await Book.findById(req.params.bookId);
        if (!book) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        if (book.availableCopies < 1) {
            return res.status(400).json({ success: false, message: 'No copies available' });
        }

        // Check max books limit
        const maxBooks = await getSetting('maxBooksPerStudent', 2);
        const activeCount = await BorrowRecord.countDocuments({
            student: req.user._id,
            status: { $in: ['requested', 'issued', 'overdue'] }
        });

        if (activeCount >= maxBooks) {
            return res.status(400).json({
                success: false,
                message: `You can only borrow up to ${maxBooks} books at a time`
            });
        }

        // Check if already requested/borrowed
        const existing = await BorrowRecord.findOne({
            student: req.user._id,
            book: req.params.bookId,
            status: { $in: ['requested', 'issued', 'overdue'] }
        });

        if (existing) {
            return res.status(400).json({
                success: false,
                message: 'You have already requested or borrowed this book'
            });
        }

        const record = await BorrowRecord.create({
            student: req.user._id,
            book: req.params.bookId,
            status: 'requested'
        });

        const populated = await BorrowRecord.findById(record._id).populate('book');
        res.status(201).json({ success: true, data: populated });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/borrow/requests
// @desc    Get all borrow requests (admin)
// @access  Private/Admin
router.get('/requests', protect, adminOnly, async (req, res) => {
    try {
        const { status } = req.query;
        const query = status ? { status } : {};

        const records = await BorrowRecord.find(query)
            .populate('student', 'name email studentId phone')
            .populate('book', 'title author bookId')
            .sort('-createdAt');

        res.json({ success: true, count: records.length, data: records });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/borrow/overdue
// @desc    Get all overdue books
// @access  Private/Admin
router.get('/overdue', protect, adminOnly, async (req, res) => {
    try {
        // First update any that should be overdue
        const now = new Date();
        await BorrowRecord.updateMany(
            { status: 'issued', dueDate: { $lt: now } },
            { status: 'overdue' }
        );

        const records = await BorrowRecord.find({ status: 'overdue' })
            .populate('student', 'name email studentId phone')
            .populate('book', 'title author bookId')
            .sort('dueDate');

        // Calculate fines
        const finePerDay = await getSetting('finePerDay', 5);
        const dataWithFines = records.map(record => {
            const daysOverdue = Math.ceil((now - record.dueDate) / (1000 * 60 * 60 * 24));
            return {
                ...record.toObject(),
                daysOverdue,
                calculatedFine: daysOverdue * finePerDay
            };
        });

        res.json({ success: true, count: records.length, data: dataWithFines });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/borrow/approve/:id
// @desc    Approve borrow request
// @access  Private/Admin
router.put('/approve/:id', protect, adminOnly, async (req, res) => {
    try {
        const record = await BorrowRecord.findById(req.params.id).populate('book');
        if (!record) {
            return res.status(404).json({ success: false, message: 'Record not found' });
        }

        if (record.status !== 'requested') {
            return res.status(400).json({ success: false, message: 'Only requested records can be approved' });
        }

        // Check availability
        if (record.book.availableCopies < 1) {
            return res.status(400).json({ success: false, message: 'No copies available' });
        }

        // Update book availability
        await Book.findByIdAndUpdate(record.book._id, { $inc: { availableCopies: -1 } });

        // Update record
        const borrowDays = await getSetting('borrowDurationDays', 14);
        const issueDate = new Date();
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + borrowDays);

        record.status = 'issued';
        record.issueDate = issueDate;
        record.dueDate = dueDate;
        await record.save();

        const populated = await BorrowRecord.findById(record._id)
            .populate('student', 'name email studentId')
            .populate('book');

        res.json({ success: true, data: populated });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/borrow/reject/:id
// @desc    Reject borrow request
// @access  Private/Admin
router.put('/reject/:id', protect, adminOnly, async (req, res) => {
    try {
        const record = await BorrowRecord.findById(req.params.id);
        if (!record) {
            return res.status(404).json({ success: false, message: 'Record not found' });
        }

        record.status = 'rejected';
        record.adminNotes = req.body.reason || '';
        await record.save();

        res.json({ success: true, data: record });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/borrow/return/:id
// @desc    Return a book
// @access  Private/Admin
router.put('/return/:id', protect, adminOnly, async (req, res) => {
    try {
        const record = await BorrowRecord.findById(req.params.id).populate('book');
        if (!record) {
            return res.status(404).json({ success: false, message: 'Record not found' });
        }

        if (!['issued', 'overdue'].includes(record.status)) {
            return res.status(400).json({ success: false, message: 'Book is not currently issued' });
        }

        // Calculate fine if overdue
        if (record.dueDate < new Date()) {
            const finePerDay = await getSetting('finePerDay', 5);
            const daysOverdue = Math.ceil((new Date() - record.dueDate) / (1000 * 60 * 60 * 24));
            record.fineAmount = daysOverdue * finePerDay;
        }

        // Update book availability
        await Book.findByIdAndUpdate(record.book._id, { $inc: { availableCopies: 1 } });

        record.status = 'returned';
        record.returnDate = new Date();
        record.finePaid = req.body.finePaid || false;
        await record.save();

        res.json({ success: true, data: record });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/borrow/renew/:id
// @desc    Renew a book
// @access  Private
router.put('/renew/:id', protect, async (req, res) => {
    try {
        const record = await BorrowRecord.findById(req.params.id);
        if (!record) {
            return res.status(404).json({ success: false, message: 'Record not found' });
        }

        // Check ownership
        if (record.student.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        if (record.status === 'overdue') {
            return res.status(400).json({ success: false, message: 'Cannot renew overdue books' });
        }

        const renewalAllowed = await getSetting('renewalAllowed', true);
        const maxRenewals = await getSetting('maxRenewals', 1);

        if (!renewalAllowed) {
            return res.status(400).json({ success: false, message: 'Renewals are not allowed' });
        }

        if (record.renewalCount >= maxRenewals) {
            return res.status(400).json({ success: false, message: 'Maximum renewals reached' });
        }

        const borrowDays = await getSetting('borrowDurationDays', 14);
        const newDueDate = new Date(record.dueDate);
        newDueDate.setDate(newDueDate.getDate() + borrowDays);

        record.dueDate = newDueDate;
        record.renewalCount += 1;
        await record.save();

        res.json({ success: true, data: record });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;

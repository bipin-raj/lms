const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const Allocation = require('../models/Allocation');
const BorrowRecord = require('../models/BorrowRecord');
const { protect, adminOnly } = require('../middleware/auth.middleware');

// Initialize Razorpay
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// @route   POST /api/payments/create-order
// @desc    Create Razorpay order
// @access  Private
router.post('/create-order', protect, async (req, res) => {
    try {
        const { amount, paymentType, allocationId, borrowRecordId } = req.body;

        const options = {
            amount: amount * 100, // Razorpay expects amount in paise
            currency: 'INR',
            receipt: `receipt_${Date.now()}`
        };

        const order = await razorpay.orders.create(options);

        const payment = await Payment.create({
            student: req.user._id,
            allocation: allocationId || undefined,
            borrowRecord: borrowRecordId || undefined,
            amount,
            paymentType,
            razorpayOrderId: order.id,
            status: 'pending'
        });

        res.json({
            success: true,
            data: {
                orderId: order.id,
                amount: order.amount,
                currency: order.currency,
                paymentId: payment._id,
                key: process.env.RAZORPAY_KEY_ID
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/payments/verify
// @desc    Verify Razorpay payment
// @access  Private
router.post('/verify', protect, async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentId } = req.body;

        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest('hex');

        const isAuthentic = expectedSignature === razorpay_signature;

        if (!isAuthentic) {
            await Payment.findByIdAndUpdate(paymentId, { status: 'failed' });
            return res.status(400).json({ success: false, message: 'Payment verification failed' });
        }

        const payment = await Payment.findByIdAndUpdate(
            paymentId,
            {
                razorpayPaymentId: razorpay_payment_id,
                razorpaySignature: razorpay_signature,
                status: 'completed'
            },
            { new: true }
        );

        // Update related records
        if (payment.allocation) {
            await Allocation.findByIdAndUpdate(payment.allocation, { payment: payment._id });
        }
        if (payment.borrowRecord) {
            await BorrowRecord.findByIdAndUpdate(payment.borrowRecord, { finePaid: true });
        }

        res.json({ success: true, data: payment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/payments
// @desc    Get all payments
// @access  Private/Admin
router.get('/', protect, adminOnly, async (req, res) => {
    try {
        const { status, paymentType } = req.query;
        const query = {};

        if (status) query.status = status;
        if (paymentType) query.paymentType = paymentType;

        const payments = await Payment.find(query)
            .populate('student', 'name email studentId')
            .populate('allocation')
            .sort('-createdAt');

        res.json({ success: true, count: payments.length, data: payments });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/payments/my
// @desc    Get current user's payments
// @access  Private
router.get('/my', protect, async (req, res) => {
    try {
        const payments = await Payment.find({ student: req.user._id })
            .populate('allocation')
            .sort('-createdAt');

        res.json({ success: true, count: payments.length, data: payments });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/payments/cash
// @desc    Record cash payment (admin)
// @access  Private/Admin
router.post('/cash', protect, adminOnly, async (req, res) => {
    try {
        const { studentId, amount, paymentType, allocationId, borrowRecordId, transactionId } = req.body;

        const payment = await Payment.create({
            student: studentId,
            allocation: allocationId || undefined,
            borrowRecord: borrowRecordId || undefined,
            amount,
            paymentType,
            paymentMethod: 'cash',
            transactionId: transactionId || `CASH_${Date.now()}`,
            status: 'completed'
        });

        if (borrowRecordId) {
            await BorrowRecord.findByIdAndUpdate(borrowRecordId, { finePaid: true });
        }

        res.status(201).json({ success: true, data: payment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;

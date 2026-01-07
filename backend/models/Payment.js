const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    allocation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Allocation'
    },
    borrowRecord: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BorrowRecord'
    },
    amount: {
        type: Number,
        required: true
    },
    paymentType: {
        type: String,
        enum: ['seat_allocation', 'fine', 'membership'],
        required: true
    },
    paymentMethod: {
        type: String,
        enum: ['razorpay', 'upi', 'cash'],
        default: 'razorpay'
    },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    transactionId: String,
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'pending'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Payment', paymentSchema);

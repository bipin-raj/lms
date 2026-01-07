const mongoose = require('mongoose');

const borrowRecordSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    book: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book',
        required: true
    },
    status: {
        type: String,
        enum: ['requested', 'issued', 'returned', 'overdue', 'rejected'],
        default: 'requested'
    },
    issueDate: {
        type: Date
    },
    dueDate: {
        type: Date
    },
    returnDate: {
        type: Date
    },
    fineAmount: {
        type: Number,
        default: 0
    },
    finePaid: {
        type: Boolean,
        default: false
    },
    renewalCount: {
        type: Number,
        default: 0
    },
    adminNotes: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

// Calculate overdue status
borrowRecordSchema.methods.checkOverdue = function () {
    if (this.status === 'issued' && this.dueDate < new Date()) {
        this.status = 'overdue';
    }
    return this;
};

module.exports = mongoose.model('BorrowRecord', borrowRecordSchema);

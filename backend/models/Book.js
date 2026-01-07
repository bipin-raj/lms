const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    bookId: {
        type: String,
        unique: true
    },
    title: {
        type: String,
        required: [true, 'Please add a title'],
        trim: true
    },
    author: {
        type: String,
        required: [true, 'Please add an author'],
        trim: true
    },
    category: {
        type: String,
        required: [true, 'Please add a category'],
        trim: true
    },
    isbn: {
        type: String,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    coverImage: {
        type: String,
        default: ''
    },
    totalCopies: {
        type: Number,
        required: true,
        min: 1,
        default: 1
    },
    availableCopies: {
        type: Number,
        required: true,
        min: 0,
        default: 1
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Generate book ID
bookSchema.pre('save', async function (next) {
    if (!this.bookId) {
        const count = await this.constructor.countDocuments();
        this.bookId = `BK${String(count + 1).padStart(5, '0')}`;
    }
    next();
});

module.exports = mongoose.model('Book', bookSchema);

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please add a valid email']
    },
    password: {
        type: String,
        required: [true, 'Please add a password'],
        minlength: 6,
        select: false
    },
    role: {
        type: String,
        enum: ['admin', 'student'],
        default: 'student'
    },
    phone: {
        type: String,
        required: [true, 'Please add a phone number']
    },
    studentId: {
        type: String,
        unique: true,
        sparse: true
    },
    address: String,
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Generate student ID
userSchema.pre('save', async function (next) {
    if (this.role === 'student' && !this.studentId) {
        const count = await this.constructor.countDocuments({ role: 'student' });
        this.studentId = `STU${String(count + 1).padStart(5, '0')}`;
    }
    next();
});

module.exports = mongoose.model('User', userSchema);

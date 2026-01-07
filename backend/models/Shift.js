const mongoose = require('mongoose');

const shiftSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a shift name'],
        trim: true
    },
    startTime: {
        type: String,
        required: [true, 'Please add start time']
    },
    endTime: {
        type: String,
        required: [true, 'Please add end time']
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Shift', shiftSchema);

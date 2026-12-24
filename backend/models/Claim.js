// models/Claim.js: a student's request to get an item back
const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema(
    {
        // Relationship: which item is being claimed
        item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
        // Relationship: who is claiming it
        claimant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        // Why it is theirs (colour, lock screen, serial number...)
        message: {
            type: String,
            required: [true, 'Please explain why this item is yours'],
            trim: true,
            minlength: [10, 'Please give at least 10 characters of detail'],
        },
        proof: { type: String, trim: true, default: '' },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
        },
    },
    { timestamps: true }
);

// One claim per student per item
claimSchema.index({ item: 1, claimant: 1 }, { unique: true });

module.exports = mongoose.model('Claim', claimSchema);
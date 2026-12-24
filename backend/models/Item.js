// models/Item.js: a lost or found item posted by a student
const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
            maxlength: [100, 'Title cannot be longer than 100 characters'],
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
            trim: true,
        },
        // Was it lost (owner is searching) or found (finder has it)?
        type: {
            type: String,
            enum: { values: ['lost', 'found'], message: 'Type must be lost or found' },
            required: [true, 'Type is required'],
        },
        // Relationship: points to a Category document
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'Category is required'],
        },
        location: {
            type: String,
            required: [true, 'Location is required'],
            trim: true,
        },
        date: { type: Date, default: Date.now },
        imageUrl: { type: String, trim: true, default: '' },
        // open = still looking, returned = handed back to the owner
        status: {
            type: String,
            enum: ['open', 'returned'],
            default: 'open',
        },
        // Relationship: the user who posted the item
        postedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Item', itemSchema);
// services/claimService.js: claim logic and business rules
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { createError } = require('./authService');

// A student submits a claim for an item
const create = async (data, user) => {
    const item = await Item.findById(data.itemId);
    if (!item) throw createError('Item not found', 404);

    // Rule 1: the item must still be open
    if (item.status !== 'open') {
        throw createError('This item has already been returned', 400);
    }
    // Rule 2: you cannot claim your own post
    if (item.postedBy.toString() === user._id.toString()) {
        throw createError('You cannot claim your own item', 400);
    }
    // Rule 3: one claim per student per item
    const existing = await Claim.findOne({ item: item._id, claimant: user._id });
    if (existing) throw createError('You have already claimed this item', 400);

    return Claim.create({
        item: item._id,
        claimant: user._id,
        message: data.message,
        proof: data.proof,
    });
};

// Admin sees all claims, a student sees only their own
const getAll = async (user, query) => {
    const filter = user.role === 'admin' ? {} : { claimant: user._id };
    if (query.status) filter.status = query.status;

    return Claim.find(filter)
        .populate('item', 'title type status location')
        .populate('claimant', 'name email')
        .sort({ createdAt: -1 });
};

const getById = async (id, user) => {
    const claim = await Claim.findById(id)
        .populate('item', 'title type status location description')
        .populate('claimant', 'name email');
    if (!claim) throw createError('Claim not found', 404);

    const isOwner = claim.claimant._id.toString() === user._id.toString();
    if (!isOwner && user.role !== 'admin') {
        throw createError('You can only view your own claims', 403);
    }
    return claim;
};

// Admin approves or rejects a claim
const review = async (id, status) => {
    if (!['approved', 'rejected'].includes(status)) {
        throw createError('Status must be approved or rejected', 400);
    }
    const claim = await Claim.findById(id);
    if (!claim) throw createError('Claim not found', 404);
    if (claim.status !== 'pending') {
        throw createError('This claim was already reviewed', 400);
    }

    claim.status = status;
    await claim.save();

    if (status === 'approved') {
        // The item goes back to its owner
        await Item.findByIdAndUpdate(claim.item, { status: 'returned' });
        // All other pending claims for the same item are rejected
        await Claim.updateMany(
            { item: claim.item, _id: { $ne: claim._id }, status: 'pending' },
            { status: 'rejected' }
        );
    }
    return claim;
};

// The claimant may withdraw a pending claim; an admin may delete any
const remove = async (id, user) => {
    const claim = await Claim.findById(id);
    if (!claim) throw createError('Claim not found', 404);

    const isOwner = claim.claimant.toString() === user._id.toString();
    if (!isOwner && user.role !== 'admin') {
        throw createError('You can only delete your own claims', 403);
    }
    if (user.role !== 'admin' && claim.status !== 'pending') {
        throw createError('Only pending claims can be withdrawn', 400);
    }
    await claim.deleteOne();
};

module.exports = { create, getAll, getById, review, remove };
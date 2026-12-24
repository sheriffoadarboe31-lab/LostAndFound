// services/itemService.js: item logic (search, filter, pagination, ownership)
const Item = require('../models/Item');
const { createError } = require('./authService');

// Makes user text safe to use inside a regular expression
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Only the owner of the item or an admin may change or delete it
const ensureOwnerOrAdmin = (item, user) => {
    const isOwner = item.postedBy.toString() === user._id.toString();
    if (!isOwner && user.role !== 'admin') {
        throw createError('You can only change your own items', 403);
    }
};

// LIST: /api/items?search=phone&type=found&category=ID&status=open&page=1&limit=8
const getAll = async (query) => {
    const page = Math.max(parseInt(query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(query.limit) || 8, 1), 50);

    // Build the MongoDB filter only from the params that were sent
    const filter = {};
    if (query.type) filter.type = query.type;
    if (query.category) filter.category = query.category;
    if (query.status) filter.status = query.status;
    if (query.search) {
        const rx = new RegExp(escapeRegex(query.search), 'i'); // 'i' = ignore case
        filter.$or = [{ title: rx }, { description: rx }, { location: rx }];
    }

    const total = await Item.countDocuments(filter);
    const items = await Item.find(filter)
        .populate('category', 'name')   // replace the id with the category name
        .populate('postedBy', 'name')   // and the poster's name
        .sort({ createdAt: -1 })        // newest first
        .skip((page - 1) * limit)
        .limit(limit);

    return { items, page, pages: Math.ceil(total / limit), total };
};

const getById = async (id) => {
    const item = await Item.findById(id)
        .populate('category', 'name')
        .populate('postedBy', 'name email');
    if (!item) throw createError('Item not found', 404);
    return item;
};

const create = async (data, user) => {
    // postedBy comes from the logged-in user, never from the request body
    return Item.create({
        title: data.title,
        description: data.description,
        type: data.type,
        category: data.category,
        location: data.location,
        date: data.date,
        imageUrl: data.imageUrl,
        postedBy: user._id,
    });
};

const update = async (id, data, user) => {
    const item = await Item.findById(id);
    if (!item) throw createError('Item not found', 404);
    ensureOwnerOrAdmin(item, user);

    // Fields a user may edit. Only an admin may also change the status.
    const fields = ['title', 'description', 'type', 'category', 'location', 'date', 'imageUrl'];
    if (user.role === 'admin') fields.push('status');
    fields.forEach((f) => {
        if (data[f] !== undefined) item[f] = data[f];
    });

    return item.save(); // validation runs again
};

const remove = async (id, user) => {
    const item = await Item.findById(id);
    if (!item) throw createError('Item not found', 404);
    ensureOwnerOrAdmin(item, user);
    await item.deleteOne();
};

module.exports = { getAll, getById, create, update, remove };
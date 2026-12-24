// controllers/itemController.js: request in, response out
const itemService = require('../services/itemService');

// GET /api/items?search=&type=&category=&status=&page=&limit=
const getItems = async (req, res) => {
    res.json(await itemService.getAll(req.query));
};

// GET /api/items/:id
const getItem = async (req, res) => {
    res.json(await itemService.getById(req.params.id));
};

// POST /api/items
const createItem = async (req, res) => {
    const item = await itemService.create(req.body || {}, req.user);
    res.status(201).json(item);
};

// PUT /api/items/:id
const updateItem = async (req, res) => {
    res.json(await itemService.update(req.params.id, req.body || {}, req.user));
};

// DELETE /api/items/:id
const deleteItem = async (req, res) => {
    await itemService.remove(req.params.id, req.user);
    res.json({ message: 'Item deleted' });
};

module.exports = { getItems, getItem, createItem, updateItem, deleteItem };
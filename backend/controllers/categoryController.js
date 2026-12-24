// controllers/categoryController.js: request in, response out
const categoryService = require('../services/categoryService');

const getCategories = async (req, res) => {
    res.json(await categoryService.getAll());
};

const getCategory = async (req, res) => {
    res.json(await categoryService.getById(req.params.id));
};

const createCategory = async (req, res) => {
    const category = await categoryService.create(req.body || {});
    res.status(201).json(category);
};

const updateCategory = async (req, res) => {
    res.json(await categoryService.update(req.params.id, req.body || {}));
};

const deleteCategory = async (req, res) => {
    await categoryService.remove(req.params.id);
    res.json({ message: 'Category deleted' });
};

module.exports = {
    getCategories,
    getCategory,
    createCategory,
    updateCategory,
    deleteCategory,
};
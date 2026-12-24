// services/categoryService.js: category logic
const Category = require('../models/Category');
const { createError } = require('./authService');

const getAll = async () => Category.find().sort({ name: 1 });

const getById = async (id) => {
    const category = await Category.findById(id);
    if (!category) throw createError('Category not found', 404);
    return category;
};

const create = async (data) => {
    // Pick only the fields we allow, ignore anything else in the body
    return Category.create({ name: data.name, description: data.description });
};

const update = async (id, data) => {
    const category = await getById(id);
    if (data.name !== undefined) category.name = data.name;
    if (data.description !== undefined) category.description = data.description;
    return category.save(); // runs the validation again
};

const remove = async (id) => {
    const category = await getById(id);
    await category.deleteOne();
};

module.exports = { getAll, getById, create, update, remove };
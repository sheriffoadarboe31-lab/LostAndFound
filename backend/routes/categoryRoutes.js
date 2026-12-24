// routes/categoryRoutes.js
const express = require('express');
const c = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Any logged-in user can read categories
router.get('/', protect, c.getCategories);
router.get('/:id', protect, c.getCategory);

// Only admins can change them
router.post('/', protect, authorize('admin'), c.createCategory);
router.put('/:id', protect, authorize('admin'), c.updateCategory);
router.delete('/:id', protect, authorize('admin'), c.deleteCategory);

module.exports = router;
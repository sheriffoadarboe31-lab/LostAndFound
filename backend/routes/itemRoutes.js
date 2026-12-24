// routes/itemRoutes.js: every item route needs a login
const express = require('express');
const c = require('../controllers/itemController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, c.getItems);
router.get('/:id', protect, c.getItem);
router.post('/', protect, c.createItem);
router.put('/:id', protect, c.updateItem);    // owner or admin (checked in service)
router.delete('/:id', protect, c.deleteItem); // owner or admin (checked in service)

module.exports = router;
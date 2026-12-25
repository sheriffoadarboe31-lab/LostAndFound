// routes/statsRoutes.js
const express = require('express');
const { getStats } = require('../controllers/statsController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, authorize('admin'), getStats); // admin only

module.exports = router;
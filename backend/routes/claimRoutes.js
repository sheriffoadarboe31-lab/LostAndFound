// routes/claimRoutes.js
const express = require('express');
const c = require('../controllers/claimController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, c.createClaim);
router.get('/', protect, c.getClaims);
router.get('/:id', protect, c.getClaim);
router.put('/:id', protect, authorize('admin'), c.reviewClaim); // approve / reject
router.delete('/:id', protect, c.deleteClaim);

module.exports = router;
// routes/authRoutes.js: lists the auth URLs
const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register); // anyone can register
router.post('/login', login);       // anyone can log in
router.get('/me', protect, getMe);  // only logged-in users

module.exports = router;
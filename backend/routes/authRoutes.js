// routes/authRoutes.js: lists the auth URLs
const express = require('express');
const { register, login } = require('../controllers/authController');

const router = express.Router();

router.post('/register', register); // anyone can register
router.post('/login', login);       // anyone can log in

module.exports = router;
// controllers/authController.js: no logic here, it only connects
// the request to the service and sends the answer back
const authService = require('../services/authService');

// POST /api/auth/register
const register = async (req, res) => {
    const { user, token } = await authService.register(req.body || {});
    res.status(201).json({ user, token });
};

// POST /api/auth/login
const login = async (req, res) => {
    const { user, token } = await authService.login(req.body || {});
    res.json({ user, token });
};

// GET /api/auth/me: returns the logged-in user (set by protect)
const getMe = async (req, res) => {
    res.json({ user: req.user });
};

module.exports = { register, login, getMe };
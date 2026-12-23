// controllers/authController.js: no logic here, it only connects
// the request to the service and sends the answer back
const authService = require('../services/authService');

// POST /api/auth/register
// Errors thrown in the service go to the error handler automatically (Express 5).
const register = async (req, res) => {
    const { user, token } = await authService.register(req.body || {});
    res.status(201).json({ user, token });
};

// POST /api/auth/login
const login = async (req, res) => {
    const { user, token } = await authService.login(req.body || {});
    res.json({ user, token });
};

module.exports = { register, login };
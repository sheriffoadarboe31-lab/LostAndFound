// middleware/auth.js: guards for routes
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createError } = require('../services/authService');

// PROTECT: only logged-in users may pass.
// The frontend sends the token in a header:  Authorization: Bearer <token>
const protect = async (req, res, next) => {
    let token;

    // 1. Read the token from the header
    const header = req.headers.authorization;
    if (header && header.startsWith('Bearer ')) {
        token = header.split(' ')[1];
    }
    if (!token) throw createError('Not authorized, no token', 401);

    // 2. Check that the token is real and not expired
    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        throw createError('Not authorized, token invalid or expired', 401);
    }

    // 3. Load the user and attach it to the request,
    //    so later code can use req.user
    const user = await User.findById(decoded.id);
    if (!user) throw createError('User no longer exists', 401);

    req.user = user;
    next(); // let the request continue
};

// AUTHORIZE: only the listed roles may pass. Use it AFTER protect.
// Example:  router.delete('/:id', protect, authorize('admin'), handler)
const authorize = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
        throw createError('You do not have permission to do this', 403);
    }
    next();
};

module.exports = { protect, authorize };
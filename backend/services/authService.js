// services/authService.js: register and login logic (no req/res here)
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Small helper: makes an Error that also carries an HTTP status code.
const createError = (message, statusCode) => {
    const err = new Error(message);
    err.statusCode = statusCode;
    return err;
};

// Makes the JWT: a signed token the frontend sends with later requests.
// It stores the user's id and role, and expires after 7 days.
const generateToken = (user) =>
    jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: '7d',
    });

// REGISTER: create a new student account
const register = async ({ name, email, password }) => {
    if (!name || !email || !password) {
        throw createError('Please provide name, email and password', 400);
    }

    // Refuse an email that is already used.
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) throw createError('Email already registered', 400);

    // We do NOT read "role" from the request, so nobody can make
    // themselves admin. New users are always students (the default).
    // The password is hashed by the pre('save') hook in the model.
    const user = await User.create({ name, email, password });

    return { user, token: generateToken(user) };
};

// LOGIN: check email + password, return the user and a token
const login = async ({ email, password }) => {
    if (!email || !password) {
        throw createError('Please provide email and password', 400);
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    // Same message for "no such user" and "wrong password",
    // so attackers cannot learn which emails exist.
    if (!user || !(await user.matchPassword(password))) {
        throw createError('Invalid email or password', 401);
    }

    return { user, token: generateToken(user) };
};

module.exports = { register, login, createError };
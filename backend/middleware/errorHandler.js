// middleware/errorHandler.js: turns any error into a clean JSON reply
module.exports = (err, req, res, next) => {
    let status = err.statusCode || 500; // 500 = unexpected server error
    let message = err.message || 'Server error';

    // Mongoose validation errors (e.g. password too short) -> 400
    if (err.name === 'ValidationError') {
        status = 400;
        message = Object.values(err.errors).map((e) => e.message).join(', ');
    }

    // Duplicate unique value (e.g. same email) -> 400
    if (err.code === 11000) {
        status = 400;
        message = 'That value is already in use';
    }

    res.status(status).json({ message });
};
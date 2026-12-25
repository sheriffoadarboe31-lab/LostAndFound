// controllers/statsController.js
const statsService = require('../services/statsService');

// GET /api/stats (admin only)
const getStats = async (req, res) => {
    res.json(await statsService.getStats());
};

module.exports = { getStats };
// controllers/claimController.js: request in, response out
const claimService = require('../services/claimService');

// POST /api/claims   body: { itemId, message, proof }
const createClaim = async (req, res) => {
    const claim = await claimService.create(req.body || {}, req.user);
    res.status(201).json(claim);
};

// GET /api/claims
const getClaims = async (req, res) => {
    res.json(await claimService.getAll(req.user, req.query));
};

// GET /api/claims/:id
const getClaim = async (req, res) => {
    res.json(await claimService.getById(req.params.id, req.user));
};

// PUT /api/claims/:id   body: { status: 'approved' | 'rejected' }  (admin)
const reviewClaim = async (req, res) => {
    const { status } = req.body || {};
    res.json(await claimService.review(req.params.id, status));
};

// DELETE /api/claims/:id
const deleteClaim = async (req, res) => {
    await claimService.remove(req.params.id, req.user);
    res.json({ message: 'Claim deleted' });
};

module.exports = { createClaim, getClaims, getClaim, reviewClaim, deleteClaim };
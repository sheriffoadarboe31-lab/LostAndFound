// services/statsService.js: numbers for the admin dashboard
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const User = require('../models/User');

const getStats = async () => {
    // Run all the counts at the same time (faster than one by one)
    const [totalItems, lostItems, foundItems, returnedItems, pendingClaims, totalUsers, byCategory] =
        await Promise.all([
            Item.countDocuments(),
            Item.countDocuments({ type: 'lost' }),
            Item.countDocuments({ type: 'found' }),
            Item.countDocuments({ status: 'returned' }),
            Claim.countDocuments({ status: 'pending' }),
            User.countDocuments(),
            // How many items in each category (joins the category name)
            Item.aggregate([
                { $group: { _id: '$category', count: { $sum: 1 } } },
                { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' } },
                { $unwind: '$cat' },
                { $project: { _id: 0, name: '$cat.name', count: 1 } },
                { $sort: { count: -1 } },
            ]),
        ]);

    return {
        totalItems,
        lostItems,
        foundItems,
        returnedItems,
        openItems: totalItems - returnedItems,
        pendingClaims,
        totalUsers,
        itemsByCategory: byCategory,
    };
};

module.exports = { getStats };
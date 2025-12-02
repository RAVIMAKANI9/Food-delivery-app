const SubscriptionPlan = require('../models/SubscriptionPlan');

const quotaMiddleware = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Not authenticated' });
        }

        const plan = await SubscriptionPlan.findOne({ userId: req.user.id });

        if (!plan) {
            return res.status(404).json({ message: 'Subscription plan not found' });
        }

        if (new Date(plan.expiresAt) < new Date()) {
            return res.status(403).json({ message: 'Subscription plan expired' });
        }

        if (plan.briefsUsed >= plan.briefsQuota) {
            return res.status(403).json({
                message: 'Quota exceeded',
                quota: plan.briefsQuota,
                used: plan.briefsUsed,
            });
        }

        req.plan = plan;
        next();
    } catch (error) {
        console.error('Error checking quota:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = quotaMiddleware;

const mongoose = require('mongoose');

const subscriptionPlanSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    planName: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
    briefsQuota: { type: Number, default: 5 },
    briefsUsed: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('SubscriptionPlan', subscriptionPlanSchema);

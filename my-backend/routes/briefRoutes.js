const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const quotaMiddleware = require('../middleware/quotaMiddleware');
const Brief = require('../models/Brief');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const router = express.Router();

// Create Brief
router.post('/', authMiddleware, quotaMiddleware, async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({ message: 'Title and content are required' });
        }

        const brief = new Brief({
            userId: req.user.id,
            title,
            content,
        });
        await brief.save();

        // Update quota
        const plan = await SubscriptionPlan.findOne({ userId: req.user.id });
        if (plan) {
            plan.briefsUsed += 1;
            await plan.save();
        }

        res.status(201).json({
            message: 'Brief created successfully',
            brief,
        });
    } catch (error) {
        console.error('Error creating brief:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get User's Briefs with Pagination
router.get('/', authMiddleware, async (req, res) => {
    try {
        const { page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = req.query;
        const skip = (page - 1) * limit;

        const sortObj = {};
        sortObj[sortBy] = order === 'desc' ? -1 : 1;

        const briefs = await Brief.find({
            userId: req.user.id,
            isDeleted: false,
        })
            .sort(sortObj)
            .skip(skip)
            .limit(Number(limit));

        const total = await Brief.countDocuments({
            userId: req.user.id,
            isDeleted: false,
        });

        const plan = await SubscriptionPlan.findOne({ userId: req.user.id });

        res.json({
            briefs,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / limit),
            },
            quota: plan ? {
                briefsQuota: plan.briefsQuota,
                briefsUsed: plan.briefsUsed,
            } : null,
        });
    } catch (error) {
        console.error('Error fetching briefs:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get Brief by ID
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const brief = await Brief.findById(req.params.id);

        if (!brief) {
            return res.status(404).json({ message: 'Brief not found' });
        }

        if (brief.userId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (brief.isDeleted) {
            return res.status(404).json({ message: 'Brief not found' });
        }

        res.json(brief);
    } catch (error) {
        console.error('Error fetching brief:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update Brief
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const brief = await Brief.findById(req.params.id);

        if (!brief) {
            return res.status(404).json({ message: 'Brief not found' });
        }

        if (brief.userId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (brief.isDeleted) {
            return res.status(404).json({ message: 'Brief not found' });
        }

        const { title, content } = req.body;

        if (title) brief.title = title;
        if (content) brief.content = content;
        brief.updatedAt = new Date();

        await brief.save();

        res.json({
            message: 'Brief updated successfully',
            brief,
        });
    } catch (error) {
        console.error('Error updating brief:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Soft Delete Brief
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const brief = await Brief.findById(req.params.id);

        if (!brief) {
            return res.status(404).json({ message: 'Brief not found' });
        }

        if (brief.userId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        brief.isDeleted = true;
        brief.deletedAt = new Date();
        await brief.save();

        res.json({ message: 'Brief deleted successfully' });
    } catch (error) {
        console.error('Error deleting brief:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Export Brief as Markdown
router.get('/:id/export.md', authMiddleware, async (req, res) => {
    try {
        const brief = await Brief.findById(req.params.id);

        if (!brief) {
            return res.status(404).json({ message: 'Brief not found' });
        }

        if (brief.userId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (brief.isDeleted) {
            return res.status(404).json({ message: 'Brief not found' });
        }

        const markdown = `# ${brief.title}\n\n${brief.content}`;

        res.setHeader('Content-Type', 'text/markdown');
        res.setHeader('Content-Disposition', `attachment; filename="${brief.title}.md"`);
        res.send(markdown);
    } catch (error) {
        console.error('Error exporting brief:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Export Brief as JSON
router.get('/:id/export.json', authMiddleware, async (req, res) => {
    try {
        const brief = await Brief.findById(req.params.id);

        if (!brief) {
            return res.status(404).json({ message: 'Brief not found' });
        }

        if (brief.userId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (brief.isDeleted) {
            return res.status(404).json({ message: 'Brief not found' });
        }

        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="${brief.title}.json"`);
        res.json({
            id: brief._id,
            title: brief.title,
            content: brief.content,
            createdAt: brief.createdAt,
            updatedAt: brief.updatedAt,
        });
    } catch (error) {
        console.error('Error exporting brief:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

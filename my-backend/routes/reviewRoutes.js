const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const Review = require('../models/Review');
const Product = require('../models/Product');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const router = express.Router();

// Validation for creating a review
const reviewValidation = [
    body('productId')
        .isMongoId()
        .withMessage('Valid product ID is required'),
    body('rating')
        .isInt({ min: 1, max: 5 })
        .withMessage('Rating must be between 1 and 5'),
    body('comment')
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Comment cannot exceed 1000 characters')
];

// Create a new review (authenticated users only)
router.post('/', authenticateToken, reviewValidation, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                message: 'Validation failed', 
                errors: errors.array() 
            });
        }

        const { productId, rating, comment } = req.body;
        
        // Check if product exists
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        
        // Check if user already reviewed this product
        const existingReview = await Review.findOne({
            productId,
            userId: req.user._id
        });
        
        if (existingReview) {
            return res.status(400).json({ message: 'You have already reviewed this product' });
        }
        
        // Use authenticated user's ID instead of trusting client
        const userId = req.user._id;
        
        const newReview = new Review({ 
            productId, 
            userId, 
            rating, 
            comment 
        });
        
        await newReview.save();
        const populatedReview = await Review.findById(newReview._id)
            .populate('userId', 'fullName')
            .populate('productId', 'name');
        
        res.status(201).json({
            message: 'Review created successfully',
            review: populatedReview
        });
    } catch (error) {
        console.error('Error creating review:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get reviews for a product (public endpoint)
router.get('/product/:productId', optionalAuth, async (req, res) => {
    try {
        const { page = 1, limit = 10, sort = 'createdAt' } = req.query;
        
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        
        // Build sort object
        const sortObj = {};
        if (sort === 'rating') {
            sortObj.rating = -1;
        } else if (sort === 'oldest') {
            sortObj.createdAt = 1;
        } else {
            sortObj.createdAt = -1; // newest first
        }
        
        const reviews = await Review.find({ productId: req.params.productId })
            .populate('userId', 'fullName')
            .populate('productId', 'name')
            .sort(sortObj)
            .skip(skip)
            .limit(limitNum);
            
        const total = await Review.countDocuments({ productId: req.params.productId });
        
        // Calculate average rating
        const stats = await Review.aggregate([
            { $match: { productId: mongoose.Types.ObjectId(req.params.productId) } },
            {
                $group: {
                    _id: null,
                    averageRating: { $avg: '$rating' },
                    totalReviews: { $sum: 1 }
                }
            }
        ]);
        
        const averageRating = stats.length > 0 ? stats[0].averageRating : 0;
        const totalReviews = stats.length > 0 ? stats[0].totalReviews : 0;
        
        res.json({
            reviews,
            stats: {
                averageRating: Math.round(averageRating * 10) / 10,
                totalReviews
            },
            pagination: {
                current: pageNum,
                pages: Math.ceil(total / limitNum),
                total
            }
        });
    } catch (error) {
        console.error('Error fetching reviews:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get all reviews by the authenticated user
router.get('/my-reviews', authenticateToken, async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        
        const reviews = await Review.find({ userId: req.user._id })
            .populate('productId', 'name imageUrl')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);
            
        const total = await Review.countDocuments({ userId: req.user._id });
        
        res.json({
            reviews,
            pagination: {
                current: pageNum,
                pages: Math.ceil(total / limitNum),
                total
            }
        });
    } catch (error) {
        console.error('Error fetching user reviews:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update a review (only by the author)
router.put('/:id', authenticateToken, [
    body('rating')
        .optional()
        .isInt({ min: 1, max: 5 })
        .withMessage('Rating must be between 1 and 5'),
    body('comment')
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Comment cannot exceed 1000 characters')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                message: 'Validation failed', 
                errors: errors.array() 
            });
        }

        const review = await Review.findOne({
            _id: req.params.id,
            userId: req.user._id
        });
        
        if (!review) {
            return res.status(404).json({ message: 'Review not found or you are not the author' });
        }
        
        const updatedReview = await Review.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('userId', 'fullName').populate('productId', 'name');
        
        res.json({
            message: 'Review updated successfully',
            review: updatedReview
        });
    } catch (error) {
        console.error('Error updating review:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete a review (only by the author)
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const review = await Review.findOne({
            _id: req.params.id,
            userId: req.user._id
        });
        
        if (!review) {
            return res.status(404).json({ message: 'Review not found or you are not the author' });
        }
        
        await Review.findByIdAndDelete(req.params.id);
        
        res.json({ 
            message: 'Review deleted successfully',
            review 
        });
    } catch (error) {
        console.error('Error deleting review:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
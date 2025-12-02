const express = require('express');
const { body, validationResult } = require('express-validator');
const Category = require('../models/Category');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');
const router = express.Router();

// Get all categories (public endpoint)
router.get('/', optionalAuth, async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 });
        res.json({ categories });
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get category by slug (public endpoint)
router.get('/slug/:slug', optionalAuth, async (req, res) => {
    try {
        const category = await Category.findOne({ slug: req.params.slug });
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }
        res.json({ category });
    } catch (error) {
        console.error('Error fetching category:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get category by ID (public endpoint)
router.get('/:id', optionalAuth, async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }
        res.json({ category });
    } catch (error) {
        console.error('Error fetching category:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Validation for creating/updating categories
const categoryValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Category name is required')
        .isLength({ min: 2, max: 50 })
        .withMessage('Category name must be between 2 and 50 characters'),
    body('description')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Description cannot exceed 500 characters')
];

// Create a new category (admin only)
router.post('/', authenticateToken, requireAdmin, categoryValidation, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                message: 'Validation failed', 
                errors: errors.array() 
            });
        }

        const { name, description } = req.body;
        
        // Check if category already exists
        const existingCategory = await Category.findOne({
            $or: [
                { name: name.trim() },
                { slug: name.toLowerCase().replace(/\s+/g, '-') }
            ]
        });
        
        if (existingCategory) {
            return res.status(400).json({ message: 'Category already exists' });
        }
        
        const newCategory = new Category({ name, description });
        await newCategory.save();
        
        res.status(201).json({
            message: 'Category created successfully',
            category: newCategory
        });
    } catch (error) {
        console.error('Error creating category:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update a category (admin only)
router.put('/:id', authenticateToken, requireAdmin, categoryValidation, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                message: 'Validation failed', 
                errors: errors.array() 
            });
        }

        const { name, description } = req.body;
        
        // Check if category exists and if new name conflicts with existing category
        if (name) {
            const existingCategory = await Category.findOne({
                _id: { $ne: req.params.id },
                $or: [
                    { name: name.trim() },
                    { slug: name.toLowerCase().replace(/\s+/g, '-') }
                ]
            });
            
            if (existingCategory) {
                return res.status(400).json({ message: 'Category name already exists' });
            }
        }
        
        const updatedCategory = await Category.findByIdAndUpdate(
            req.params.id,
            { name, description },
            { new: true, runValidators: true }
        );
        
        if (!updatedCategory) {
            return res.status(404).json({ message: 'Category not found' });
        }
        
        res.json({
            message: 'Category updated successfully',
            category: updatedCategory
        });
    } catch (error) {
        console.error('Error updating category:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete a category (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const deletedCategory = await Category.findByIdAndDelete(req.params.id);
        
        if (!deletedCategory) {
            return res.status(404).json({ message: 'Category not found' });
        }
        
        res.json({ 
            message: 'Category deleted successfully',
            category: deletedCategory
        });
    } catch (error) {
        console.error('Error deleting category:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
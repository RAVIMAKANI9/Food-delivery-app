const express = require('express');
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const router = express.Router();

// Validation for creating an order
const createOrderValidation = [
    body('items').isArray({ min: 1 }).withMessage('Items array is required and must not be empty'),
    body('items.*.productId').isMongoId().withMessage('Valid product ID is required'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('total').isFloat({ min: 0 }).withMessage('Total must be a positive number'),
    body('deliveryAddress').optional().isString().withMessage('Delivery address must be a string')
];

// Create a new order (authenticated users only)
router.post('/', authenticateToken, createOrderValidation, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                message: 'Validation failed', 
                errors: errors.array() 
            });
        }

        const { items, total, deliveryAddress } = req.body;
        
        // Use authenticated user's ID instead of trusting client
        const userId = req.user._id;

        const newOrder = new Order({ 
            userId, 
            items, 
            total, 
            deliveryAddress: deliveryAddress || req.user.address 
        });
        
        await newOrder.save();
        const populatedOrder = await Order.findById(newOrder._id)
            .populate('items.productId')
            .populate('userId', 'fullName email');
            
        res.status(201).json(populatedOrder);
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get all orders for the authenticated user
router.get('/my-orders', authenticateToken, async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user._id })
            .populate('items.productId')
            .sort({ createdAt: -1 });
        res.json({ orders });
    } catch (error) {
        console.error('Error fetching user orders:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get specific order (only if it belongs to the authenticated user)
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const order = await Order.findOne({ 
            _id: req.params.id, 
            userId: req.user._id 
        }).populate('items.productId').populate('userId', 'fullName email');
        
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        
        res.json(order);
    } catch (error) {
        console.error('Error fetching order:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Admin only: Get all orders
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const orders = await Order.find({})
            .populate('items.productId')
            .populate('userId', 'fullName email')
            .sort({ createdAt: -1 });
        res.json({ orders });
    } catch (error) {
        console.error('Error fetching all orders:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update order status (admin only)
router.put('/:id/status', authenticateToken, requireAdmin, [
    body('status').isIn(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']).withMessage('Invalid status')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                message: 'Validation failed', 
                errors: errors.array() 
            });
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            req.params.id, 
            { status: req.body.status }, 
            { new: true, runValidators: true }
        ).populate('items.productId').populate('userId', 'fullName email');
        
        if (!updatedOrder) {
            return res.status(404).json({ message: 'Order not found' });
        }
        
        res.json({ 
            message: 'Order status updated successfully',
            order: updatedOrder 
        });
    } catch (error) {
        console.error('Error updating order status:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Cancel order (user can cancel their own orders, admin can cancel any)
router.put('/:id/cancel', authenticateToken, async (req, res) => {
    try {
        let order;
        
        if (req.user.isAdmin) {
            order = await Order.findById(req.params.id);
        } else {
            order = await Order.findOne({ 
                _id: req.params.id, 
                userId: req.user._id 
            });
        }
        
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        
        if (order.status === 'Delivered') {
            return res.status(400).json({ message: 'Cannot cancel delivered order' });
        }
        
        if (order.status === 'Cancelled') {
            return res.status(400).json({ message: 'Order is already cancelled' });
        }
        
        order.status = 'Cancelled';
        await order.save();
        
        const populatedOrder = await Order.findById(order._id)
            .populate('items.productId')
            .populate('userId', 'fullName email');
            
        res.json({ 
            message: 'Order cancelled successfully',
            order: populatedOrder 
        });
    } catch (error) {
        console.error('Error cancelling order:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
const express = require('express');
const { body, validationResult } = require('express-validator');
const Payment = require('../models/Payment');
const Order = require('../models/Order');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const router = express.Router();

// Validation for creating a payment
const paymentValidation = [
    body('orderId')
        .isMongoId()
        .withMessage('Valid order ID is required'),
    body('amount')
        .isFloat({ min: 0.01 })
        .withMessage('Amount must be a positive number'),
    body('method')
        .isIn(['Credit Card', 'Debit Card', 'PayPal', 'Cash on Delivery', 'Bank Transfer'])
        .withMessage('Invalid payment method')
];

// Create a new payment (authenticated users only)
router.post('/', authenticateToken, paymentValidation, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                message: 'Validation failed', 
                errors: errors.array() 
            });
        }

        const { orderId, amount, method } = req.body;
        
        // Check if order exists and belongs to the user
        const order = await Order.findOne({
            _id: orderId,
            userId: req.user._id
        }).populate('userId');
        
        if (!order) {
            return res.status(404).json({ message: 'Order not found or you are not authorized' });
        }
        
        // Check if payment already exists for this order
        const existingPayment = await Payment.findOne({ orderId });
        if (existingPayment) {
            return res.status(400).json({ message: 'Payment already exists for this order' });
        }
        
        // Verify amount matches order total
        if (Math.abs(amount - order.total) > 0.01) {
            return res.status(400).json({ 
                message: 'Payment amount does not match order total',
                expectedAmount: order.total,
                providedAmount: amount
            });
        }
        
        const newPayment = new Payment({ 
            orderId, 
            amount, 
            method,
            status: 'Pending'
        });
        
        await newPayment.save();
        const populatedPayment = await Payment.findById(newPayment._id)
            .populate('orderId')
            .populate({
                path: 'orderId',
                populate: {
                    path: 'userId',
                    select: 'fullName email'
                }
            });
        
        res.status(201).json({
            message: 'Payment created successfully',
            payment: populatedPayment
        });
    } catch (error) {
        console.error('Error creating payment:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get payment details by order ID (only if order belongs to user or admin)
router.get('/order/:orderId', authenticateToken, async (req, res) => {
    try {
        const orderId = req.params.orderId;
        
        // Check if order belongs to user or if user is admin
        const order = await Order.findOne({
            _id: orderId,
            userId: req.user.isAdmin ? { $exists: true } : req.user._id
        });
        
        if (!order) {
            return res.status(404).json({ message: 'Order not found or you are not authorized' });
        }
        
        const payment = await Payment.findOne({ orderId })
            .populate('orderId')
            .populate({
                path: 'orderId',
                populate: {
                    path: 'userId',
                    select: 'fullName email'
                }
            });
            
        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }
        
        res.json({ payment });
    } catch (error) {
        console.error('Error fetching payment:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get payment by ID (only if payment belongs to user or admin)
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate('orderId')
            .populate({
                path: 'orderId',
                populate: {
                    path: 'userId',
                    select: 'fullName email'
                }
            });
            
        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }
        
        // Check if user owns this payment or is admin
        if (!req.user.isAdmin && payment.orderId.userId._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'You are not authorized to view this payment' });
        }
        
        res.json({ payment });
    } catch (error) {
        console.error('Error fetching payment:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update payment status (admin only)
router.put('/:id/status', authenticateToken, requireAdmin, [
    body('status')
        .isIn(['Pending', 'Processing', 'Completed', 'Failed', 'Refunded'])
        .withMessage('Invalid payment status')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                message: 'Validation failed', 
                errors: errors.array() 
            });
        }

        const updatedPayment = await Payment.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true, runValidators: true }
        ).populate('orderId');
        
        if (!updatedPayment) {
            return res.status(404).json({ message: 'Payment not found' });
        }
        
        res.json({
            message: 'Payment status updated successfully',
            payment: updatedPayment
        });
    } catch (error) {
        console.error('Error updating payment status:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Admin only: Get all payments
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { status, method, page = 1, limit = 20 } = req.query;
        
        // Build filter object
        const filter = {};
        if (status) filter.status = status;
        if (method) filter.method = method;
        
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        
        const payments = await Payment.find(filter)
            .populate('orderId')
            .populate({
                path: 'orderId',
                populate: {
                    path: 'userId',
                    select: 'fullName email'
                }
            })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);
            
        const total = await Payment.countDocuments(filter);
        
        res.json({
            payments,
            pagination: {
                current: pageNum,
                pages: Math.ceil(total / limitNum),
                total
            }
        });
    } catch (error) {
        console.error('Error fetching payments:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
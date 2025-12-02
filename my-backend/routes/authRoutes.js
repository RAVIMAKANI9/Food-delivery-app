const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const { createClient } = require('redis');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

let redisClient = null;
if (process.env.REDIS_URL) {
    redisClient = createClient({ url: process.env.REDIS_URL });
    redisClient.connect().catch(err => {
        console.warn('Redis connection failed:', err.message);
    });
}

const generateAccessToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '15m' });
};

const generateRefreshToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
};

// Register
router.post('/register', async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ fullName, email, password: hashedPassword });
        await newUser.save();

        // Create free subscription plan
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30);
        const plan = new SubscriptionPlan({
            userId: newUser._id,
            planName: 'free',
            briefsQuota: 5,
            expiresAt,
        });
        await plan.save();

        res.status(201).json({ message: 'User registered successfully', userId: newUser._id });
    } catch (error) {
        console.error('Error registering user:', error);
        res.status(500).json({ message: 'An error occurred. Please try again later.' });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        // Store refresh token in Redis if available
        if (redisClient) {
            try {
                await redisClient.setEx(`refresh_token:${user._id}`, 7 * 24 * 60 * 60, refreshToken);
            } catch (err) {
                console.warn('Failed to store refresh token in Redis:', err.message);
            }
        }

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        res.json({
            accessToken,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
            },
        });
    } catch (error) {
        console.error('Error logging in:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Refresh Token
router.post('/refresh', async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({ message: 'No refresh token provided' });
        }

        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        
        // Verify token against Redis if available
        if (redisClient) {
            try {
                const storedToken = await redisClient.get(`refresh_token:${decoded.id}`);
                if (!storedToken || storedToken !== refreshToken) {
                    return res.status(401).json({ message: 'Invalid refresh token' });
                }
            } catch (err) {
                console.warn('Redis check failed, but JWT is valid:', err.message);
            }
        }

        const accessToken = generateAccessToken(decoded.id);

        res.json({ accessToken });
    } catch (error) {
        console.error('Error refreshing token:', error);
        res.status(401).json({ message: 'Invalid refresh token' });
    }
});

// Profile
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Not authenticated' });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const plan = await SubscriptionPlan.findOne({ userId: req.user.id });

        res.json({
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                address: user.address,
            },
            subscription: plan ? {
                planName: plan.planName,
                briefsQuota: plan.briefsQuota,
                briefsUsed: plan.briefsUsed,
                expiresAt: plan.expiresAt,
            } : null,
        });
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Logout
router.post('/logout', authMiddleware, async (req, res) => {
    try {
        if (req.user && redisClient) {
            try {
                await redisClient.del(`refresh_token:${req.user.id}`);
            } catch (err) {
                console.warn('Failed to delete refresh token from Redis:', err.message);
            }
        }

        res.clearCookie('refreshToken');
        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        console.error('Error logging out:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

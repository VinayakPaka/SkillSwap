const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   GET /api/users/profile
// @desc    Get current user's profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('ratings.from', 'name avatar');
        res.json({ user });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('bio').optional().trim().isLength({ max: 500 }).withMessage('Bio must be less than 500 characters'),
    body('location').optional().trim()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, bio, location, avatar } = req.body;

        const updateFields = {};
        if (name) updateFields.name = name;
        if (bio !== undefined) updateFields.bio = bio;
        if (location !== undefined) updateFields.location = location;
        if (avatar !== undefined) updateFields.avatar = avatar;

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updateFields },
            { new: true }
        ).populate('ratings.from', 'name avatar');

        res.json({ user });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/users/skills
// @desc    Update user's skills (offered and wanted)
// @access  Private
router.put('/skills', auth, async (req, res) => {
    try {
        const { skillsOffered, skillsWanted } = req.body;

        const updateFields = {};
        if (skillsOffered !== undefined) updateFields.skillsOffered = skillsOffered;
        if (skillsWanted !== undefined) updateFields.skillsWanted = skillsWanted;

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updateFields },
            { new: true }
        );

        res.json({
            user: {
                id: user._id,
                name: user.name,
                skillsOffered: user.skillsOffered,
                skillsWanted: user.skillsWanted
            }
        });
    } catch (error) {
        console.error('Update skills error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/users/:id
// @desc    Get user by ID (public profile)
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const userId = req.params.id;

        // Validate that userId is a valid ObjectId
        if (!userId || userId === 'undefined' || userId === 'null' || userId.length !== 24) {
            return res.status(400).json({ message: 'Invalid user ID' });
        }

        const user = await User.findById(userId)
            .select('-password')
            .populate('ratings.from', 'name avatar');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ user });
    } catch (error) {
        console.error('Get user error:', error);
        if (error.kind === 'ObjectId') {
            return res.status(400).json({ message: 'Invalid user ID format' });
        }
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/users/:id/rate
// @desc    Rate a user after skill exchange
// @access  Private
router.post('/:id/rate', auth, [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional().trim().isLength({ max: 500 })
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        if (req.params.id === req.user._id.toString()) {
            return res.status(400).json({ message: 'You cannot rate yourself' });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const { rating, comment, requestId } = req.body;

        // Check if already rated by this user
        const existingRating = user.ratings.find(
            r => r.from.toString() === req.user._id.toString()
        );

        if (existingRating) {
            return res.status(400).json({ message: 'You have already rated this user' });
        }

        // Add rating
        user.ratings.push({
            from: req.user._id,
            rating,
            comment
        });

        // Calculate new average
        user.calculateAverageRating();
        await user.save();

        res.json({
            message: 'Rating submitted successfully',
            averageRating: user.averageRating
        });
    } catch (error) {
        console.error('Rate user error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

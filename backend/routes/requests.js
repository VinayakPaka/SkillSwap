const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const SkillRequest = require('../models/SkillRequest');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   POST /api/requests
// @desc    Send a skill swap request
// @access  Private
router.post('/', auth, [
    body('receiverId').notEmpty().withMessage('Receiver ID is required'),
    body('skillOffered').notEmpty().withMessage('Skill offered is required'),
    body('skillWanted').notEmpty().withMessage('Skill wanted is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { receiverId, skillOffered, skillWanted, message } = req.body;

        // Validate receiverId
        if (!receiverId || receiverId === 'undefined' || receiverId === 'null' || receiverId.length !== 24) {
            return res.status(400).json({ message: 'Invalid receiver ID' });
        }

        // Check if receiver exists
        const receiver = await User.findById(receiverId);
        if (!receiver) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if sender is trying to send to themselves
        if (receiverId === req.user._id.toString()) {
            return res.status(400).json({ message: 'You cannot send a request to yourself' });
        }

        // Check if there's already a pending request between these users
        const existingRequest = await SkillRequest.findOne({
            $or: [
                { sender: req.user._id, receiver: receiverId, status: 'pending' },
                { sender: receiverId, receiver: req.user._id, status: 'pending' }
            ]
        });

        if (existingRequest) {
            return res.status(400).json({ message: 'A pending request already exists with this user' });
        }

        const newRequest = new SkillRequest({
            sender: req.user._id,
            receiver: receiverId,
            skillOffered,
            skillWanted,
            message: message || ''
        });

        await newRequest.save();

        // Populate sender and receiver info
        await newRequest.populate([
            { path: 'sender', select: 'name avatar' },
            { path: 'receiver', select: 'name avatar' }
        ]);

        res.status(201).json({ request: newRequest });
    } catch (error) {
        console.error('Create request error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/requests
// @desc    Get all requests for current user (sent and received)
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const { status, type } = req.query;

        let query = {
            $or: [
                { sender: req.user._id },
                { receiver: req.user._id }
            ]
        };

        // Filter by status if provided
        if (status) {
            query.status = status;
        }

        // Filter by type (sent or received)
        if (type === 'sent') {
            query = { sender: req.user._id };
            if (status) query.status = status;
        } else if (type === 'received') {
            query = { receiver: req.user._id };
            if (status) query.status = status;
        }

        const requests = await SkillRequest.find(query)
            .populate('sender', 'name avatar averageRating')
            .populate('receiver', 'name avatar averageRating')
            .sort({ createdAt: -1 });

        // Separate into sent and received for convenience
        const sent = requests.filter(r => r.sender._id.toString() === req.user._id.toString());
        const received = requests.filter(r => r.receiver._id.toString() === req.user._id.toString());

        res.json({
            requests,
            sent,
            received
        });
    } catch (error) {
        console.error('Get requests error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/requests/:id
// @desc    Get single request by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const request = await SkillRequest.findById(req.params.id)
            .populate('sender', 'name avatar email bio skillsOffered skillsWanted averageRating')
            .populate('receiver', 'name avatar email bio skillsOffered skillsWanted averageRating');

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        // Check if user is part of this request
        if (request.sender._id.toString() !== req.user._id.toString() &&
            request.receiver._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to view this request' });
        }

        res.json({ request });
    } catch (error) {
        console.error('Get request error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/requests/:id
// @desc    Accept or reject a request
// @access  Private
router.put('/:id', auth, [
    body('status').isIn(['accepted', 'rejected']).withMessage('Status must be accepted or rejected')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const request = await SkillRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        // Only the receiver can accept/reject
        if (request.receiver.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Only the receiver can accept or reject' });
        }

        // Can only update pending requests
        if (request.status !== 'pending') {
            return res.status(400).json({ message: 'This request has already been processed' });
        }

        request.status = req.body.status;
        await request.save();

        await request.populate([
            { path: 'sender', select: 'name avatar' },
            { path: 'receiver', select: 'name avatar' }
        ]);

        res.json({ request });
    } catch (error) {
        console.error('Update request error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/requests/:id/complete
// @desc    Mark request as completed
// @access  Private
router.put('/:id/complete', auth, async (req, res) => {
    try {
        const request = await SkillRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        // Only participants can complete
        if (request.sender.toString() !== req.user._id.toString() &&
            request.receiver.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Can only complete accepted requests
        if (request.status !== 'accepted') {
            return res.status(400).json({ message: 'Can only complete accepted requests' });
        }

        request.status = 'completed';
        await request.save();

        // Increment total swaps for both users
        await User.findByIdAndUpdate(request.sender, { $inc: { totalSwaps: 1 } });
        await User.findByIdAndUpdate(request.receiver, { $inc: { totalSwaps: 1 } });

        await request.populate([
            { path: 'sender', select: 'name avatar' },
            { path: 'receiver', select: 'name avatar' }
        ]);

        res.json({ request, message: 'Skill swap completed successfully!' });
    } catch (error) {
        console.error('Complete request error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/requests/:id/cancel
// @desc    Cancel a request (only sender can cancel pending requests)
// @access  Private
router.put('/:id/cancel', auth, async (req, res) => {
    try {
        const request = await SkillRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        // Only sender can cancel
        if (request.sender.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Only the sender can cancel' });
        }

        // Can only cancel pending requests
        if (request.status !== 'pending') {
            return res.status(400).json({ message: 'Can only cancel pending requests' });
        }

        request.status = 'cancelled';
        await request.save();

        res.json({ message: 'Request cancelled successfully' });
    } catch (error) {
        console.error('Cancel request error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

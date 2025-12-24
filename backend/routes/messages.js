const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Message = require('../models/Message');
const SkillRequest = require('../models/SkillRequest');
const auth = require('../middleware/auth');

// @route   GET /api/messages/:requestId
// @desc    Get all messages for a specific request (chat)
// @access  Private
router.get('/:requestId', auth, async (req, res) => {
    try {
        const { requestId } = req.params;
        const { page = 1, limit = 50 } = req.query;

        // Check if request exists and user is part of it
        const request = await SkillRequest.findById(requestId);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        // Check if user is part of this request
        if (request.sender.toString() !== req.user._id.toString() &&
            request.receiver.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to view these messages' });
        }

        // Check if chat is allowed (only for accepted or completed requests)
        if (!['accepted', 'completed'].includes(request.status)) {
            return res.status(400).json({ message: 'Chat is only available for accepted requests' });
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const messages = await Message.find({ request: requestId })
            .populate('sender', 'name avatar')
            .populate('receiver', 'name avatar')
            .sort({ createdAt: 1 })
            .skip(skip)
            .limit(parseInt(limit));

        // Mark messages as read for current user
        await Message.updateMany(
            {
                request: requestId,
                receiver: req.user._id,
                read: false
            },
            { $set: { read: true } }
        );

        const totalCount = await Message.countDocuments({ request: requestId });

        res.json({
            messages,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(totalCount / parseInt(limit)),
                totalCount,
                hasMore: skip + messages.length < totalCount
            }
        });
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/messages
// @desc    Send a new message
// @access  Private
router.post('/', auth, [
    body('requestId').notEmpty().withMessage('Request ID is required'),
    body('content').trim().notEmpty().withMessage('Message content is required')
        .isLength({ max: 1000 }).withMessage('Message must be less than 1000 characters')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { requestId, content } = req.body;

        // Check if request exists and user is part of it
        const request = await SkillRequest.findById(requestId)
            .populate('sender', 'name avatar')
            .populate('receiver', 'name avatar');

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        // Check if user is part of this request
        const isSender = request.sender._id.toString() === req.user._id.toString();
        const isReceiver = request.receiver._id.toString() === req.user._id.toString();

        if (!isSender && !isReceiver) {
            return res.status(403).json({ message: 'Not authorized to send messages in this chat' });
        }

        // Check if chat is allowed
        if (!['accepted', 'completed'].includes(request.status)) {
            return res.status(400).json({ message: 'Chat is only available for accepted requests' });
        }

        // Determine receiver
        const receiverId = isSender ? request.receiver._id : request.sender._id;

        const newMessage = new Message({
            sender: req.user._id,
            receiver: receiverId,
            request: requestId,
            content
        });

        await newMessage.save();

        // Populate sender info
        await newMessage.populate('sender', 'name avatar');
        await newMessage.populate('receiver', 'name avatar');

        res.status(201).json({ message: newMessage });
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/messages/unread/count
// @desc    Get count of unread messages for current user
// @access  Private
router.get('/unread/count', auth, async (req, res) => {
    try {
        const count = await Message.countDocuments({
            receiver: req.user._id,
            read: false
        });

        res.json({ unreadCount: count });
    } catch (error) {
        console.error('Get unread count error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/messages/conversations
// @desc    Get all conversations (requests with messages) for current user
// @access  Private
router.get('/conversations/list', auth, async (req, res) => {
    try {
        // Get all accepted/completed requests for this user
        const requests = await SkillRequest.find({
            $or: [
                { sender: req.user._id },
                { receiver: req.user._id }
            ],
            status: { $in: ['accepted', 'completed'] }
        })
            .populate('sender', 'name avatar')
            .populate('receiver', 'name avatar')
            .sort({ updatedAt: -1 });

        // For each request, get the last message and unread count
        const conversations = await Promise.all(requests.map(async (request) => {
            const lastMessage = await Message.findOne({ request: request._id })
                .sort({ createdAt: -1 });

            const unreadCount = await Message.countDocuments({
                request: request._id,
                receiver: req.user._id,
                read: false
            });

            // Determine the other user
            const otherUser = request.sender._id.toString() === req.user._id.toString()
                ? request.receiver
                : request.sender;

            return {
                requestId: request._id,
                skillOffered: request.skillOffered,
                skillWanted: request.skillWanted,
                status: request.status,
                otherUser,
                lastMessage: lastMessage ? {
                    content: lastMessage.content,
                    createdAt: lastMessage.createdAt,
                    isFromMe: lastMessage.sender.toString() === req.user._id.toString()
                } : null,
                unreadCount
            };
        }));

        res.json({ conversations });
    } catch (error) {
        console.error('Get conversations error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

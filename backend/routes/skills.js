const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   GET /api/skills
// @desc    Browse all available skills from other users
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const { category, search, page = 1, limit = 20 } = req.query;

        // Build query to find users with skills offered
        let query = {
            _id: { $ne: req.user._id }, // Exclude current user
            isActive: true,
            'skillsOffered.0': { $exists: true } // Must have at least one skill offered
        };

        // Filter by category if provided
        if (category && category !== 'All') {
            query['skillsOffered.category'] = category;
        }

        // Search by skill name if provided
        if (search) {
            query['skillsOffered.name'] = { $regex: search, $options: 'i' };
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const users = await User.find(query)
            .select('name avatar bio location skillsOffered skillsWanted averageRating totalSwaps')
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ averageRating: -1, totalSwaps: -1 });

        // Transform data to flat skill listings
        const skillListings = [];
        users.forEach(user => {
            user.skillsOffered.forEach(skill => {
                // Apply filters at skill level too
                if (category && category !== 'All' && skill.category !== category) return;
                if (search && !skill.name.toLowerCase().includes(search.toLowerCase())) return;

                skillListings.push({
                    skillId: skill._id,
                    skillName: skill.name,
                    skillCategory: skill.category,
                    skillDescription: skill.description,
                    skillLevel: skill.level,
                    user: {
                        id: user._id,
                        name: user.name,
                        avatar: user.avatar,
                        bio: user.bio,
                        location: user.location,
                        averageRating: user.averageRating,
                        totalSwaps: user.totalSwaps,
                        skillsWanted: user.skillsWanted
                    }
                });
            });
        });

        const totalCount = await User.countDocuments(query);

        res.json({
            skills: skillListings,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(totalCount / parseInt(limit)),
                totalCount,
                hasMore: skip + users.length < totalCount
            }
        });
    } catch (error) {
        console.error('Get skills error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/skills/categories
// @desc    Get all skill categories
// @access  Public
router.get('/categories', (req, res) => {
    const categories = [
        'Programming',
        'Design',
        'Music',
        'Languages',
        'Arts',
        'Sports',
        'Cooking',
        'Business',
        'Other'
    ];
    res.json({ categories });
});

// @route   GET /api/skills/matches
// @desc    Get potential skill matches for current user
// @access  Private
router.get('/matches', auth, async (req, res) => {
    try {
        const currentUser = await User.findById(req.user._id);

        // If user has no skills, return empty matches with a message
        if (!currentUser.skillsWanted.length && !currentUser.skillsOffered.length) {
            return res.json({ matches: [], message: 'Add skills you offer and want to see matches' });
        }

        // Get skill names the current user wants and offers
        const wantedSkillNames = currentUser.skillsWanted.map(s => s.name.toLowerCase());
        const offeredSkillNames = currentUser.skillsOffered.map(s => s.name.toLowerCase());

        // Find all other active users with skills
        const potentialMatches = await User.find({
            _id: { $ne: req.user._id },
            isActive: true,
            $or: [
                { 'skillsOffered.0': { $exists: true } },
                { 'skillsWanted.0': { $exists: true } }
            ]
        }).select('name avatar bio location skillsOffered skillsWanted averageRating totalSwaps');

        // Score and filter matches
        const matches = potentialMatches
            .map(user => {
                const userOffered = user.skillsOffered.map(s => s.name.toLowerCase());
                const userWanted = user.skillsWanted.map(s => s.name.toLowerCase());

                // Check if there's any match (more flexible matching)
                const offersMatch = wantedSkillNames.some(skill =>
                    userOffered.some(offered =>
                        offered.includes(skill) || skill.includes(offered) ||
                        offered.split(' ').some(w => skill.includes(w)) ||
                        skill.split(' ').some(w => offered.includes(w))
                    )
                );
                const wantsMatch = offeredSkillNames.some(skill =>
                    userWanted.some(wanted =>
                        wanted.includes(skill) || skill.includes(wanted) ||
                        wanted.split(' ').some(w => skill.includes(w)) ||
                        skill.split(' ').some(w => wanted.includes(w))
                    )
                );

                // Calculate match score
                let score = 0;
                if (offersMatch && wantsMatch) score = 3; // Perfect match
                else if (offersMatch) score = 2; // They can teach what I want
                else if (wantsMatch) score = 1; // I can teach what they want
                else if (userOffered.length > 0) score = 0.5; // They have skills to offer

                return { user, score };
            })
            .filter(m => m.score > 0) // Only include matches with some relevance
            .sort((a, b) => b.score - a.score) // Sort by score descending
            .slice(0, 10) // Limit to top 10 matches
            .map(m => ({
                id: m.user._id,
                name: m.user.name,
                avatar: m.user.avatar,
                bio: m.user.bio,
                location: m.user.location,
                skillsOffered: m.user.skillsOffered,
                skillsWanted: m.user.skillsWanted,
                averageRating: m.user.averageRating,
                totalSwaps: m.user.totalSwaps,
                matchScore: m.score
            }));

        res.json({ matches });
    } catch (error) {
        console.error('Get matches error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

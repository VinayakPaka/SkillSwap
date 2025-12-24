const mongoose = require('mongoose');

const skillRequestSchema = new mongoose.Schema({
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    receiver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    skillOffered: {
        name: {
            type: String,
            required: true
        },
        category: {
            type: String,
            required: true
        }
    },
    skillWanted: {
        name: {
            type: String,
            required: true
        },
        category: {
            type: String,
            required: true
        }
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
        default: 'pending'
    },
    message: {
        type: String,
        trim: true,
        maxlength: 500
    },
    senderRated: {
        type: Boolean,
        default: false
    },
    receiverRated: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update the updatedAt field before saving
skillRequestSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

// Virtual for checking if request can be chatted
skillRequestSchema.virtual('canChat').get(function () {
    return this.status === 'accepted' || this.status === 'completed';
});

// Ensure virtuals are included in JSON
skillRequestSchema.set('toJSON', { virtuals: true });
skillRequestSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('SkillRequest', skillRequestSchema);

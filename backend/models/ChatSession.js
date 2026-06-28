const mongoose = require('mongoose');

const chatSessionSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    userName: { type: String },
    messages: [{
        role: { type: String, enum: ['user', 'assistant'], required: true },
        content: { type: String, required: true },
        timestamp: { type: Date, default: Date.now }
    }],
    lastMessageAt: { type: Date, default: Date.now }
}, {
    timestamps: true
});

const ChatSession = mongoose.model('ChatSession', chatSessionSchema);
module.exports = ChatSession;

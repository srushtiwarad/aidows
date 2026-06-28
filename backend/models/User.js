const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    id: { type: String, unique: true, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { 
        type: String, 
        required: true, 
        enum: ['superadmin', 'doctor', 'nurse', 'analyst', 'patient'],
        default: 'patient'
    },
    medicalLicense: { type: String },
    avatar: { type: String },
    color: { type: String, default: '#0080aa' },
    mobileNumber: { type: String },
    accountStatus: { type: String, enum: ['pending', 'active', 'rejected'], default: 'pending' },
    lastLogin: { type: Date },
    createdAt: { type: Date, default: Date.now }
}, {
    timestamps: true
});

// Method to compare password
userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.passwordHash);
};

const User = mongoose.model('User', userSchema);
module.exports = User;

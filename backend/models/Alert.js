const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
    id: { type: Number, unique: true },
    lv: { 
        type: String, 
        required: true, 
        enum: ['red', 'orange', 'yellow'],
        default: 'yellow'
    },
    dis: { type: String, required: true }, // Disease
    zone: { type: String, required: true },
    sc: { type: Number }, // Score
    cases: { type: Number },
    msg: { type: String },
    ack: { type: Boolean, default: false }, // Acknowledged
    auto: { type: Boolean, default: false }, // Auto-generated
    createdAt: { type: Date, default: Date.now }
}, {
    timestamps: true
});

const Alert = mongoose.model('Alert', alertSchema);
module.exports = Alert;

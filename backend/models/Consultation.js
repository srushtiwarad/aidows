const mongoose = require('mongoose');

const consultationSchema = new mongoose.Schema({
    patientId: { type: String, required: true },
    patientName: { type: String, required: true },
    doctorId: { type: String, required: true },
    doctorName: { type: String, required: true },
    status: { type: String, enum: ['Active', 'Closed'], default: 'Active' },
    messages: [
        {
            sender: { type: String, enum: ['Patient', 'Doctor'], required: true },
            text: { type: String, required: true },
            timestamp: { type: Date, default: Date.now }
        }
    ],
    prescriptions: [
        {
            tabletName: { type: String, required: true },
            dosage: { type: String, required: true },
            duration: { type: String, required: true },
            prescribedAt: { type: Date, default: Date.now }
        }
    ]
}, { timestamps: true });

module.exports = mongoose.model('Consultation', consultationSchema);

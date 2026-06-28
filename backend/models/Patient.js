const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true },
    healthHistory: [{ type: String }],
    vitals: [
        {
            date: { type: Date, default: Date.now },
            temperature: { type: Number },
            bloodPressure: { type: String },
            heartRate: { type: Number },
            spo2: { type: Number }
        }
    ],
    vaccinations: [
        {
            name: { type: String, required: true },
            status: { type: String, enum: ['Completed', 'Pending', 'Overdue'], default: 'Pending' },
            dateAdministered: { type: Date }
        }
    ],
    wellnessTips: [{ type: String }]
}, {
    timestamps: true
});

module.exports = mongoose.model('Patient', patientSchema);

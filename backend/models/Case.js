const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema({
    id: { type: String, unique: true },
    age: { type: Number },
    gender: { type: String },
    district: { type: String, required: true },
    state: { type: String },
    onset: { type: Date, required: true },
    complaint: { type: String },
    vitals: {
        temp: { type: String },
        spo2: { type: String },
        bp: { type: String },
        pulse: { type: String }
    },
    sev: { type: String }, // severity
    disease: { type: String, required: true },
    icd: { type: String },
    casetype: { type: String },
    findings: { type: String },
    treatment: { type: String },
    followup: { type: String },
    ts: { type: Number }, // timestamp in ms for threshold engine
    submittedBy: { type: String },
    submittedAt: { type: Date, default: Date.now }
}, {
    timestamps: true
});

const Case = mongoose.model('Case', caseSchema);
module.exports = Case;

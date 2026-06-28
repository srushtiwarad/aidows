const mongoose = require('mongoose');

const diseaseSchema = new mongoose.Schema({
    n: { type: String, required: true }, // Name
    icd: { type: String, unique: true, required: true }, // ICD code or identifier
    cat: { type: String }, // Category
    r: { type: String }, // Risk level (high, critical, etc.)
    vax: { type: Boolean, default: false }, // Vaccine available
    cfr: { type: String }, // Case Fatality Rate
    sym: [{ type: String }], // Symptoms
    radar: [{
        a: { type: String }, // Attribute
        v: { type: Number } // Value
    }]
}, {
    timestamps: true
});

const Disease = mongoose.model('Disease', diseaseSchema);
module.exports = Disease;

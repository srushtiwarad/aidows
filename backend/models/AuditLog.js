const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
    id: { type: String, unique: true },
    title: { type: String, required: true },
    type: { type: String, default: 'Outbreak Summary' },
    pages: { type: Number, default: 1 },
    generatedBy: { type: String },
    generatedAt: { type: Date, default: Date.now }
}, {
    timestamps: true
});

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
module.exports = AuditLog;

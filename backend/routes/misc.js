// ── Reports & Admin Routes ──
const express = require('express');
const router = express.Router();
const { requireAuth } = require('./auth');
const AuditLog = require('../models/AuditLog');
const User = require('../models/User');
const Alert = require('../models/Alert');
const Case = require('../models/Case');

// GET /api/reports
router.get('/reports', requireAuth, async (req, res) => {
  const reports = await AuditLog.find().sort({ generatedAt: -1 });
  return res.json({ reports, total: reports.length });
});

// POST /api/reports  (log a generated report)
router.post('/reports', requireAuth, async (req, res) => {
  const { title, type, pages } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const entry = new AuditLog({
    id: `RPT-${Date.now()}`,
    title,
    type: type || 'Outbreak Summary',
    pages: pages || 1,
    generatedBy: req.user.name,
    generatedAt: new Date(),
  });
  await entry.save();
  return res.status(201).json({ success: true, report: entry });
});

// GET /api/admin/users  (superadmin and doctor)
router.get('/admin/users', requireAuth, async (req, res) => {
  if (req.user.role !== 'superadmin' && req.user.role !== 'doctor')
    return res.status(403).json({ error: 'Superadmin or Doctor only' });
  
  const users = await User.find({}, 'id name email role avatar color lastLogin createdAt accountStatus mobileNumber');
  return res.json({ users });
});

// PUT /api/users/:id/validate (superadmin and doctor)
router.put('/users/:id/validate', requireAuth, async (req, res) => {
  if (req.user.role !== 'superadmin' && req.user.role !== 'doctor')
    return res.status(403).json({ error: 'Superadmin or Doctor only' });
  
  const user = await User.findOne({ id: req.params.id });
  if (!user) return res.status(404).json({ error: 'User not found' });

  user.accountStatus = 'active';
  await user.save();
  return res.json({ success: true, user: { id: user.id, accountStatus: user.accountStatus } });
});

// GET /api/admin/stats
router.get('/admin/stats', requireAuth, async (req, res) => {
  if (!['superadmin', 'analyst'].includes(req.user.role))
    return res.status(403).json({ error: 'Insufficient permissions' });
  
  const totalAlerts = await Alert.countDocuments();
  const unackedAlerts = await Alert.countDocuments({ ack: false });
  const totalCases = await Case.countDocuments();
  const totalUsers = await User.countDocuments();
  const totalReports = await AuditLog.countDocuments();

  return res.json({
    totalAlerts,
    unackedAlerts,
    totalCases,
    totalUsers,
    totalReports,
  });
});

module.exports = router;

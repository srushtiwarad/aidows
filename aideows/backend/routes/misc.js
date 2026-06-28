// ── Reports & Admin Routes ──
const express = require('express');
const router = express.Router();
const { requireAuth } = require('./auth');
const { reportLog, usersDB, alertsDB, caseLog } = require('../data');

// GET /api/reports
router.get('/reports', requireAuth, (req, res) => {
  return res.json({ reports: reportLog.slice().reverse(), total: reportLog.length });
});

// POST /api/reports  (log a generated report)
router.post('/reports', requireAuth, (req, res) => {
  const { title, type, pages } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const entry = {
    id: `RPT-${Date.now()}`,
    title,
    type: type || 'Outbreak Summary',
    pages: pages || 1,
    generatedBy: req.user.name,
    generatedAt: new Date().toISOString(),
  };
  reportLog.push(entry);
  return res.status(201).json({ success: true, report: entry });
});

// GET /api/admin/users  (superadmin only)
router.get('/admin/users', requireAuth, (req, res) => {
  if (req.user.role !== 'superadmin')
    return res.status(403).json({ error: 'Superadmin only' });
  return res.json({
    users: usersDB.map(u => ({
      id: u.id, name: u.name, email: u.email,
      role: u.role, avatar: u.avatar, color: u.color,
      lastLogin: u.lastLogin, createdAt: u.createdAt,
    })),
  });
});

// GET /api/admin/stats
router.get('/admin/stats', requireAuth, (req, res) => {
  if (!['superadmin', 'analyst'].includes(req.user.role))
    return res.status(403).json({ error: 'Insufficient permissions' });
  return res.json({
    totalAlerts: alertsDB.length,
    unackedAlerts: alertsDB.filter(a => !a.ack).length,
    totalCases: caseLog.length,
    totalUsers: usersDB.length,
    totalReports: reportLog.length,
  });
});

module.exports = router;

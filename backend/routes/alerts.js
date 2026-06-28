// ── Alert Routes ──
const express = require('express');
const router = express.Router();
const { requireAuth } = require('./auth');
const Alert = require('../models/Alert');

// GET /api/alerts
router.get('/', requireAuth, async (req, res) => {
  const { filter, unacked } = req.query;
  const query = {};
  if (filter && filter !== 'all') query.lv = filter;
  if (unacked === 'true') query.ack = false;

  const alerts = await Alert.find(query).sort({ sc: -1 });
  const total = await Alert.countDocuments();
  const unackedCount = await Alert.countDocuments({ ack: false });

  return res.json({ alerts, total, unacked: unackedCount });
});

// POST /api/alerts/:id/ack
router.post('/:id/ack', requireAuth, async (req, res) => {
  const alert = await Alert.findOne({ id: parseInt(req.params.id) });
  if (!alert) return res.status(404).json({ error: 'Alert not found' });
  alert.ack = true;
  alert.ackedBy = req.user.name;
  alert.ackedAt = new Date().toISOString();
  await alert.save();
  return res.json({ success: true, alert });
});

// POST /api/alerts  (create new — admin/superadmin only)
router.post('/', requireAuth, async (req, res) => {
  if (!['superadmin', 'doctor', 'analyst'].includes(req.user.role))
    return res.status(403).json({ error: 'Insufficient permissions' });

  const { lv, dis, zone, sc, cases, msg } = req.body;
  if (!lv || !dis || !zone) return res.status(400).json({ error: 'lv, dis, zone required' });

  // Get max ID for simple auto-increment (or just use MongoDB _id, but we keep the 'id' field for compatibility)
  const lastAlert = await Alert.findOne().sort({ id: -1 });
  const nextId = (lastAlert ? lastAlert.id : 0) + 1;

  const newAlert = new Alert({
    id: nextId,
    lv: lv || 'yellow',
    dis: String(dis),
    zone: String(zone),
    sc: parseInt(sc) || 50,
    cases: parseInt(cases) || 0,
    msg: String(msg || ''),
    ack: false,
    auto: false,
    createdAt: new Date(),
    createdBy: req.user.name,
  });
  await newAlert.save();
  return res.status(201).json({ success: true, alert: newAlert });
});

// DELETE /api/alerts/:id  (superadmin only)
router.delete('/:id', requireAuth, async (req, res) => {
  if (req.user.role !== 'superadmin')
    return res.status(403).json({ error: 'Superadmin only' });
  const result = await Alert.deleteOne({ id: parseInt(req.params.id) });
  if (result.deletedCount === 0) return res.status(404).json({ error: 'Alert not found' });
  return res.json({ success: true });
});

module.exports = router;

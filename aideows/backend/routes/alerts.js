// ── Alert Routes ──
const express = require('express');
const router = express.Router();
const { requireAuth } = require('./auth');
const { alertsDB, alertIdSeq } = require('../data');

// GET /api/alerts
router.get('/', requireAuth, (req, res) => {
  const { filter, unacked } = req.query;
  let alerts = [...alertsDB];
  if (filter && filter !== 'all') alerts = alerts.filter(a => a.lv === filter);
  if (unacked === 'true') alerts = alerts.filter(a => !a.ack);
  alerts.sort((a, b) => b.sc - a.sc);
  return res.json({ alerts, total: alertsDB.length, unacked: alertsDB.filter(a => !a.ack).length });
});

// POST /api/alerts/:id/ack
router.post('/:id/ack', requireAuth, (req, res) => {
  const alert = alertsDB.find(a => a.id === parseInt(req.params.id));
  if (!alert) return res.status(404).json({ error: 'Alert not found' });
  alert.ack = true;
  alert.ackedBy = req.user.name;
  alert.ackedAt = new Date().toISOString();
  return res.json({ success: true, alert });
});

// POST /api/alerts  (create new — admin/superadmin only)
router.post('/', requireAuth, (req, res) => {
  if (!['superadmin', 'doctor', 'analyst'].includes(req.user.role))
    return res.status(403).json({ error: 'Insufficient permissions' });

  const { lv, dis, zone, sc, cases, msg } = req.body;
  if (!lv || !dis || !zone) return res.status(400).json({ error: 'lv, dis, zone required' });

  const newAlert = {
    id: ++alertIdSeq.value,
    lv: lv || 'yellow',
    dis: String(dis),
    zone: String(zone),
    sc: parseInt(sc) || 50,
    cases: parseInt(cases) || 0,
    msg: String(msg || ''),
    ack: false,
    t: 'just now',
    auto: false,
    createdAt: new Date().toISOString(),
    createdBy: req.user.name,
  };
  alertsDB.unshift(newAlert);
  return res.status(201).json({ success: true, alert: newAlert });
});

// DELETE /api/alerts/:id  (superadmin only)
router.delete('/:id', requireAuth, (req, res) => {
  if (req.user.role !== 'superadmin')
    return res.status(403).json({ error: 'Superadmin only' });
  const idx = alertsDB.findIndex(a => a.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Alert not found' });
  alertsDB.splice(idx, 1);
  return res.json({ success: true });
});

module.exports = router;

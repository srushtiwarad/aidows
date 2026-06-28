// ── Case Routes + Threshold Engine ──
const express = require('express');
const router = express.Router();
const { requireAuth } = require('./auth');
const { caseLog, caseIdSeq, alertsDB, alertIdSeq } = require('../data');

// Threshold engine — mirrors FR-04 from the original frontend
function computeScore(sevLabel, cases) {
  const sevMap = { mild: 1, moderate: 2, severe: 3, critical: 4 };
  const sev = sevMap[sevLabel] || 2;
  const social = 1.0;    // placeholder — would come from NLP pipeline
  const baseline = 1.0;  // placeholder — seasonal baseline
  return Math.min(100, Math.round(
    cases * 0.4 + sev * 10 * 0.3 + social * 10 * 0.2 + baseline * 10 * 0.1
  ));
}

function levelFromScore(sc) {
  if (sc >= 85) return 'red';
  if (sc >= 65) return 'orange';
  if (sc >= 40) return 'yellow';
  return 'green';
}

function checkThreshold(district, diseaseName) {
  const sixH = Date.now() - 6 * 3600 * 1000;
  const recent = caseLog.filter(e =>
    e.district.toLowerCase() === district.toLowerCase() &&
    e.disease.toLowerCase() === diseaseName.toLowerCase() &&
    e.ts > sixH
  );
  return recent;
}

// POST /api/cases  (submit a new case report)
router.post('/', requireAuth, (req, res) => {
  if (!['superadmin', 'doctor', 'nurse'].includes(req.user.role))
    return res.status(403).json({ error: 'Insufficient permissions' });

  const { age, gender, district, state, onset, complaint, temp, spo2, bp, pulse,
          sev, disease, icd, casetype, findings, treatment, followup } = req.body;

  if (!district || !disease || !onset)
    return res.status(400).json({ error: 'district, disease, onset required' });

  const entry = {
    id: `CASE-${++caseIdSeq.value}`,
    age, gender, district, state, onset, complaint,
    vitals: { temp, spo2, bp, pulse },
    sev, disease, icd, casetype, findings, treatment, followup,
    ts: Date.now(),
    submittedBy: req.user.name,
    submittedAt: new Date().toISOString(),
  };
  caseLog.push(entry);

  // ── Threshold check ──
  const cluster = checkThreshold(district, disease);
  let newAlert = null;
  const sevMulti = { mild: 5, moderate: 15, severe: 25, critical: 35 };
  const sc = computeScore(sev, cluster.length * (sevMulti[sev] || 15));
  const lv = levelFromScore(sc);

  if (sc >= 40) {
    // Deduplicate: only one auto-alert per district+disease per 6h
    const exists = alertsDB.some(a =>
      !a.ack && a.dis === disease && a.zone.toLowerCase().includes(district.toLowerCase()) && a.auto
    );
    if (!exists) {
      newAlert = {
        id: ++alertIdSeq.value,
        lv,
        dis: disease,
        zone: `${district}${state ? ', ' + state : ''}`,
        sc,
        cases: cluster.length,
        msg: `Auto-alert: ${cluster.length} cases of ${disease} in ${district} within 6h. Score ${sc}/100.`,
        ack: false,
        t: 'just now',
        auto: true,
        createdAt: new Date().toISOString(),
      };
      alertsDB.unshift(newAlert);
    }
  }

  return res.status(201).json({
    success: true,
    case: entry,
    thresholdScore: sc,
    level: lv,
    alert: newAlert,
    clusterSize: cluster.length,
  });
});

// GET /api/cases  (admin/analyst view)
router.get('/', requireAuth, (req, res) => {
  if (!['superadmin', 'doctor', 'analyst'].includes(req.user.role))
    return res.status(403).json({ error: 'Insufficient permissions' });
  const recent = caseLog.slice(-200).reverse();
  return res.json({ cases: recent, total: caseLog.length });
});

// GET /api/cases/stats
router.get('/stats', requireAuth, (req, res) => {
  const last7d = Date.now() - 7 * 86400000;
  const recent = caseLog.filter(e => e.ts > last7d);
  const diseaseMap = {};
  recent.forEach(e => { diseaseMap[e.disease] = (diseaseMap[e.disease] || 0) + 1; });
  const topDisease = Object.keys(diseaseMap).sort((a, b) => diseaseMap[b] - diseaseMap[a])[0] || null;
  return res.json({ total7d: recent.length, topDisease, byDisease: diseaseMap });
});

module.exports = router;

// ── Case Routes + Threshold Engine ──
const express = require('express');
const router = express.Router();
const { requireAuth } = require('./auth');
const Case = require('../models/Case');
const Alert = require('../models/Alert');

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

async function checkThreshold(district, diseaseName) {
  const sixH = Date.now() - 6 * 3600 * 1000;
  return await Case.find({
    district: { $regex: new RegExp(`^${district}$`, 'i') },
    disease: { $regex: new RegExp(`^${diseaseName}$`, 'i') },
    ts: { $gt: sixH }
  });
}

// POST /api/cases  (submit a new case report)
router.post('/', requireAuth, async (req, res) => {
  if (!['doctor', 'nurse'].includes(req.user.role))
    return res.status(403).json({ error: 'Insufficient permissions' });

  const { age, gender, district, state, onset, complaint, temp, spo2, bp, pulse,
          sev, disease, icd, casetype, findings, treatment, followup } = req.body;

  if (!district || !disease || !onset)
    return res.status(400).json({ error: 'district, disease, onset required' });

  const lastCase = await Case.findOne().sort({ createdAt: -1 });
  const nextIdNum = lastCase && lastCase.id && lastCase.id.includes('-') ? parseInt(lastCase.id.split('-')[1]) + 1 : 1001;

  const entry = new Case({
    id: `CASE-${nextIdNum}`,
    age, gender, district, state, onset, complaint,
    vitals: { temp, spo2, bp, pulse },
    sev, disease, icd, casetype, findings, treatment, followup,
    ts: Date.now(),
    submittedBy: req.user.name,
    submittedAt: new Date(),
  });
  await entry.save();

  // ── Threshold check ──
  const cluster = await checkThreshold(district, disease);
  let newAlert = null;
  const sevMulti = { mild: 5, moderate: 15, severe: 25, critical: 35 };
  const sc = computeScore(sev, cluster.length * (sevMulti[sev] || 15));
  const lv = levelFromScore(sc);

  if (sc >= 40) {
    // Deduplicate: only one auto-alert per district+disease per 6h
    const exists = await Alert.findOne({
      ack: false,
      dis: disease,
      zone: { $regex: new RegExp(district, 'i') },
      auto: true
    });

    if (!exists) {
        const lastAlert = await Alert.findOne().sort({ id: -1 });
        const nextAlertId = (lastAlert ? lastAlert.id : 0) + 1;

        newAlert = new Alert({
            id: nextAlertId,
            lv,
            dis: disease,
            zone: `${district}${state ? ', ' + state : ''}`,
            sc,
            cases: cluster.length,
            msg: `Auto-alert: ${cluster.length} cases of ${disease} in ${district} within 6h. Score ${sc}/100.`,
            ack: false,
            auto: true,
            createdAt: new Date(),
        });
        await newAlert.save();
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
router.get('/', requireAuth, async (req, res) => {
  if (!['doctor', 'analyst'].includes(req.user.role))
    return res.status(403).json({ error: 'Insufficient permissions' });

  const recent = await Case.find().sort({ createdAt: -1 }).limit(200);
  const count = await Case.countDocuments();
  return res.json({ cases: recent, total: count });
});

// GET /api/cases/stats
router.get('/stats', requireAuth, async (req, res) => {
  const last7d = Date.now() - 7 * 86400000;
  const recent = await Case.find({ ts: { $gt: last7d } });
  const diseaseMap = {};
  recent.forEach(e => { diseaseMap[e.disease] = (diseaseMap[e.disease] || 0) + 1; });
  const topDisease = Object.keys(diseaseMap).sort((a, b) => diseaseMap[b] - diseaseMap[a])[0] || null;
  return res.json({ total7d: recent.length, topDisease, byDisease: diseaseMap });
});

module.exports = router;

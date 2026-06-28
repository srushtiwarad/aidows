const express = require('express');
const router = express.Router();
const Consultation = require('../models/Consultation');
const User = require('../models/User');
const { requireAuth } = require('./auth');

// GET /api/consultations/doctors  — MUST be before /:id routes
// Helper for patient portal dropdown
router.get('/doctors', requireAuth, async (req, res) => {
    try {
        const doctors = await User.find({ role: 'doctor' }).select('id name medicalLicense avatar color');
        res.json(doctors);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

// GET /api/consultations
router.get('/', requireAuth, async (req, res) => {
    try {
        if (req.user.role === 'superadmin' || req.user.role === 'analyst') {
            return res.json([]);
        }

        const query = req.user.role === 'patient'
            ? { patientId: req.user.id }
            : { doctorId: req.user.id };

        const consultations = await Consultation.find(query).sort('-updatedAt');
        res.json(consultations);
    } catch (err) {
        console.error('Error fetching consultations:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// POST /api/consultations — Patient initiates consultation
router.post('/', requireAuth, async (req, res) => {
    try {
        const { doctorId } = req.body;
        if (req.user.role !== 'patient') return res.status(403).json({ error: 'Only patients can initiate.' });
        if (!doctorId) return res.status(400).json({ error: 'doctorId required' });

        const doctor = await User.findOne({ id: doctorId, role: 'doctor' });
        if (!doctor) return res.status(404).json({ error: 'Doctor not found' });

        // Prevent duplicates — check for existing Active thread
        const existing = await Consultation.findOne({
            patientId: req.user.id,
            doctorId: doctor.id,
            status: 'Active'
        });
        if (existing) return res.status(200).json(existing);  // Return existing chat

        const newConsultation = new Consultation({
            patientId: req.user.id,
            patientName: req.user.name,
            doctorId: doctor.id,
            doctorName: doctor.name,
            messages: []
        });

        await newConsultation.save();
        res.status(201).json(newConsultation);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// POST /api/consultations/:id/message
router.post('/:id/message', requireAuth, async (req, res) => {
    try {
        const { text } = req.body;
        if (!text || !text.trim()) return res.status(400).json({ error: 'Message text required' });

        const consultation = await Consultation.findById(req.params.id);
        if (!consultation) return res.status(404).json({ error: 'Consultation not found' });

        if (req.user.id !== consultation.patientId && req.user.id !== consultation.doctorId) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        if (consultation.status === 'Closed') {
            return res.status(400).json({ error: 'This consultation is closed' });
        }

        const senderRole = req.user.id === consultation.patientId ? 'Patient' : 'Doctor';

        consultation.messages.push({ sender: senderRole, text: text.trim(), timestamp: new Date() });
        await consultation.save();
        res.status(201).json(consultation);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// PATCH /api/consultations/:id/close — Doctor closes a thread
router.patch('/:id/close', requireAuth, async (req, res) => {
    try {
        const consultation = await Consultation.findById(req.params.id);
        if (!consultation) return res.status(404).json({ error: 'Not found' });
        if (req.user.id !== consultation.doctorId) return res.status(403).json({ error: 'Only the attending doctor can close this.' });
        consultation.status = 'Closed';
        await consultation.save();
        res.json(consultation);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

// POST /api/consultations/:id/prescription — Doctor prescribes treatment
router.post('/:id/prescription', requireAuth, async (req, res) => {
    try {
        const { tabletName, dosage, duration } = req.body;
        if (!tabletName || !dosage || !duration) return res.status(400).json({ error: 'tabletName, dosage, and duration required' });

        const consultation = await Consultation.findById(req.params.id);
        if (!consultation) return res.status(404).json({ error: 'Consultation not found' });
        
        if (req.user.id !== consultation.doctorId) {
            return res.status(403).json({ error: 'Only the attending doctor can prescribe.' });
        }

        if (consultation.status === 'Closed') {
            return res.status(400).json({ error: 'This consultation is closed' });
        }

        consultation.prescriptions.push({ tabletName, dosage, duration, prescribedAt: new Date() });
        await consultation.save();
        res.status(201).json(consultation);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;

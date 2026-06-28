const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');
const User = require('../models/User');
const Consultation = require('../models/Consultation');
const { requireAuth } = require('./auth');

// GET /api/patients/me - Get current user's patient profile
router.get('/me', requireAuth, async (req, res) => {
    try {
        let patient = await Patient.findOne({ userId: req.user.id });
        
        // If the patient record doesn't exist, create a mock one for demonstration
        if (!patient) {
            patient = await Patient.create({
                userId: req.user.id,
                healthHistory: ['No major illnesses reported', 'Seasonal allergies'],
                vitals: [
                    { date: new Date(), temperature: 36.6, bloodPressure: '120/80', heartRate: 72, spo2: 98 },
                    { date: new Date(Date.now() - 86400000), temperature: 36.8, bloodPressure: '118/79', heartRate: 75, spo2: 99 }
                ],
                vaccinations: [
                    { name: 'COVID-19 (Covishield) - Dose 1 & 2', status: 'Completed', dateAdministered: new Date('2021-10-15') },
                    { name: 'Influenza (Flu)', status: 'Pending' },
                    { name: 'Hepatitis B', status: 'Completed', dateAdministered: new Date('2015-06-20') }
                ],
                wellnessTips: [
                    'Maintain a balanced diet rich in vegetables',
                    'Stay hydrated by drinking at least 8 glasses of water daily',
                    'Aim for 30 minutes of moderate exercise 5 days a week',
                    'Ensure you get 7-8 hours of sleep each night'
                ]
            });
        }
        
        res.json(patient);
    } catch (err) {
        console.error('Error fetching patient data:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// POST /api/patients/me/vitals - Add new vitals reading
router.post('/me/vitals', requireAuth, async (req, res) => {
    try {
        const { temperature, bloodPressure, heartRate, spo2 } = req.body;
        
        const patient = await Patient.findOne({ userId: req.user.id });
        if (!patient) return res.status(404).json({ error: 'Patient profile not found' });
        
        patient.vitals.push({
            date: new Date(),
            temperature,
            bloodPressure,
            heartRate,
            spo2
        });
        
        await patient.save();
        res.status(201).json(patient);
    } catch (err) {
        console.error('Error adding vitals:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// GET /api/patients/search/:id - Search for a patient by ID (Doctor/Nurse only)
router.get('/search/:id', requireAuth, async (req, res) => {
    try {
        if (!['doctor', 'nurse', 'superadmin'].includes(req.user.role)) {
            return res.status(403).json({ error: 'Unauthorized access' });
        }
        
        // If doctor/nurse, check if they have a consultation with this patient
        if (['doctor', 'nurse'].includes(req.user.role)) {
            const hasConsultation = await Consultation.findOne({
                $or: [
                    { doctorId: req.user.id, patientId: req.params.id },
                    { doctorId: req.user.id, patientId: req.params.id } // redundancy for safety, or check other fields
                ]
            });
            
            if (!hasConsultation) {
                return res.status(403).json({ error: 'Access Denied: You are not authorized to view this patient profile.' });
            }
        }
        
        const user = await User.findOne({ id: req.params.id, role: 'patient' }).select('id name avatar color');
        if (!user) return res.status(404).json({ error: 'Patient not found' });
        
        res.json(user);
    } catch (err) {
        console.error('Error searching patient:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// GET /api/patients/:userId - Get specific patient profile (Doctor/Nurse only)
router.get('/:userId', requireAuth, async (req, res) => {
    try {
        const isSelf = req.user.id === req.params.userId;
        const isStaff = ['doctor', 'nurse', 'superadmin'].includes(req.user.role);
        
        if (!isStaff && !isSelf) {
            return res.status(403).json({ error: 'Unauthorized access' });
        }
        
        // If doctor/nurse, check for consultation relationship
        if (['doctor', 'nurse'].includes(req.user.role) && !isSelf) {
            const hasConsultation = await Consultation.findOne({
                doctorId: req.user.id,
                patientId: req.params.userId
            });
            
            if (!hasConsultation) {
                return res.status(403).json({ error: 'Access Denied: No active consultation record found for this patient.' });
            }
        }
        
        const user = await User.findOne({ id: req.params.userId });
        if (!user) return res.status(404).json({ error: 'User not found' });

        let patient = await Patient.findOne({ userId: req.params.userId });
        
        // If the patient record doesn't exist, create a blank one
        if (!patient) {
            patient = await Patient.create({
                userId: req.params.userId,
                healthHistory: [],
                vitals: [],
                vaccinations: [],
                wellnessTips: []
            });
        }
        
        // Return both user info and patient data
        res.json({
            ...patient.toObject(),
            name: user.name,
            id: user.id,
            avatar: user.avatar,
            color: user.color
        });
    } catch (err) {
        console.error('Error fetching specific patient:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// POST /api/patients/:userId/vaccinations - Add vaccination record (Doctor/Nurse only)
router.post('/:userId/vaccinations', requireAuth, async (req, res) => {
    try {
        if (!['doctor', 'nurse', 'superadmin'].includes(req.user.role)) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        // If doctor/nurse, check for consultation relationship
        if (['doctor', 'nurse'].includes(req.user.role)) {
            const hasConsultation = await Consultation.findOne({
                doctorId: req.user.id,
                patientId: req.params.userId
            });
            
            if (!hasConsultation) {
                return res.status(403).json({ error: 'Access Denied: You cannot modify records for a patient you are not treating.' });
            }
        }
        
        const { name, status, dateAdministered } = req.body;
        if (!name) return res.status(400).json({ error: 'Vaccine name required' });
        
        const patient = await Patient.findOne({ userId: req.params.userId });
        if (!patient) return res.status(404).json({ error: 'Patient profile not found' });
        
        patient.vaccinations.push({
            name,
            status: status || 'Completed',
            dateAdministered: dateAdministered || new Date()
        });
        
        await patient.save();
        res.status(201).json(patient);
    } catch (err) {
        console.error('Error adding vaccination:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;

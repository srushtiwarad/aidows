// ── Auth Routes ──
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const ROLE_LABELS = {
  superadmin: 'Super Admin',
  doctor: 'Doctor',
  nurse: 'Nurse',
  analyst: 'Analyst',
  patient: 'Patient',
};

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password required' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user)
      return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await user.matchPassword(password);
    if (!valid)
      return res.status(401).json({ error: 'Invalid credentials' });



    // Update last login
    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign(
      { id: user.id, role: user.role, name: user.name },
      process.env.JWT_SECRET || 'aideows_dev_secret',
      { expiresIn: '8h' }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        roleLabel: ROLE_LABELS[user.role] || user.role,
        avatar: user.avatar,
        color: user.color,
        medicalLicense: user.medicalLicense,
        mobileNumber: user.mobileNumber,
        accountStatus: user.accountStatus,
      },
    });
  } catch (e) {
    console.error('Login error:', e);
    return res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, medicalLicense, mobileNumber } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: 'Name, email and password required' });
    
    if ((role === 'doctor' || role === 'nurse') && !medicalLicense) {
      return res.status(400).json({ error: 'Medical License Number is required for healthcare professionals' });
    }

    let user = await User.findOne({ email: email.toLowerCase() });
    if (user) return res.status(400).json({ error: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    
    const count = await User.countDocuments();
    const id = `usr${String(count + 1).padStart(3, '0')}`;

    user = new User({
      id,
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: role || 'patient',
      medicalLicense: medicalLicense || '',
      mobileNumber: mobileNumber || '',
      accountStatus: 'active',
      avatar: name.substring(0, 2).toUpperCase(),
    });

    await user.save();

    const token = jwt.sign(
      { id: user.id, role: user.role, name: user.name },
      process.env.JWT_SECRET || 'aideows_dev_secret',
      { expiresIn: '8h' }
    );

    return res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        roleLabel: ROLE_LABELS[user.role] || user.role,
        avatar: user.avatar,
        color: user.color,
        medicalLicense: user.medicalLicense,
        mobileNumber: user.mobileNumber,
        accountStatus: user.accountStatus,
      },
    });
  } catch (e) {
    console.error('Register error:', e);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/auth/me  (protected)
router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findOne({ id: req.user.id });
  if (!user) return res.status(404).json({ error: 'User not found' });
  return res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    roleLabel: ROLE_LABELS[user.role] || user.role,
    avatar: user.avatar,
    color: user.color,
    medicalLicense: user.medicalLicense,
    mobileNumber: user.mobileNumber,
    accountStatus: user.accountStatus,
    lastLogin: user.lastLogin,
  });
});

// POST /api/auth/logout  (just acknowledge — JWT is stateless)
router.post('/logout', requireAuth, (req, res) => {
  return res.json({ message: 'Logged out successfully' });
});

// ── Middleware ──
function requireAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer '))
    return res.status(401).json({ error: 'Authentication required' });
  try {
    const payload = jwt.verify(auth.slice(7), process.env.JWT_SECRET || 'aideows_dev_secret');
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = router;
module.exports.requireAuth = requireAuth;

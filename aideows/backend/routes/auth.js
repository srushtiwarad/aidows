// ── Auth Routes ──
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { usersDB } = require('../data');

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

    const user = usersDB.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user)
      return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid)
      return res.status(401).json({ error: 'Invalid credentials' });

    // Update last login
    user.lastLogin = new Date().toISOString();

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
      },
    });
  } catch (e) {
    console.error('Login error:', e);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/auth/me  (protected)
router.get('/me', requireAuth, (req, res) => {
  const user = usersDB.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  return res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    roleLabel: ROLE_LABELS[user.role] || user.role,
    avatar: user.avatar,
    color: user.color,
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

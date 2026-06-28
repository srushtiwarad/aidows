// ══════════════════════════════════════════════════════
//  AIDEOWS v2 — Backend Server
//  AI Disease Outbreak Warning System
// ══════════════════════════════════════════════════════
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

// ── Connect to MongoDB ──
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// ── Security middleware ──
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true,
}));

// ── Rate limiting ──
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests — please try again later.' },
});
app.use('/api/', limiter);

// AI routes get a tighter rate limit
const aiLimiter = rateLimit({ windowMs: 60000, max: 30, message: { error: 'AI rate limit exceeded' } });
app.use('/api/ai/', aiLimiter);

// ── Body parsing ──
app.use(express.json({ limit: '1mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── Routes ──
app.use('/api/auth', require('./routes/auth'));
app.use('/api/alerts', require('./routes/alerts'));
app.use('/api/cases', require('./routes/cases'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/consultations', require('./routes/consultations'));
app.use('/api', require('./routes/data'));   // diseases, countries, vaccination, etc.
app.use('/api', require('./routes/misc'));   // reports, admin

// ── Health check ──
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '2.0',
    system: 'AIDEOWS',
    timestamp: new Date().toISOString(),
    ai: !!process.env.ANTHROPIC_API_KEY,
  });
});

// ── 404 ──
app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint not found' }));

// ── Error handler ──
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`\n  ██████╗ ██╗██████╗ ███████╗ ██████╗ ██╗    ██╗███████╗`);
  console.log(`  ██╔══██╗██║██╔══██╗██╔════╝██╔═══██╗██║    ██║██╔════╝`);
  console.log(`  ███████║██║██║  ██║█████╗  ██║   ██║██║ █╗ ██║███████╗`);
  console.log(`  ██╔══██║██║██║  ██║██╔══╝  ██║   ██║██║███╗██║╚════██║`);
  console.log(`  ██║  ██║██║██████╔╝███████╗╚██████╔╝╚███╔███╔╝███████║`);
  console.log(`  ╚═╝  ╚═╝╚═╝╚═════╝ ╚══════╝ ╚═════╝  ╚══╝╚══╝ ╚══════╝`);
  console.log(`\n  🏥 AIDEOWS v2 Backend — Port ${PORT}`);
  console.log(`  ⚡ Anthropic AI: ${process.env.ANTHROPIC_API_KEY ? '✓ Configured' : '⚠ Not configured (set ANTHROPIC_API_KEY)'}`);
  console.log(`  🌐 CORS origin: ${process.env.CLIENT_ORIGIN || 'http://localhost:3000'}\n`);
});

module.exports = app;

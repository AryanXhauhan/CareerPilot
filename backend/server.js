const path = require('path');
const dotenv = require('dotenv');
const envPath = path.join(__dirname, '.env');
dotenv.config({ path: envPath });

const express = require('express');

console.log("------------------------------------------");
console.log("🛠️  ENV CHECK:");
console.log("📂 Path:", envPath);
console.log("🔑 GROQ KEY:", process.env.GROQ_API_KEY ? "LOADED (Starts with " + process.env.GROQ_API_KEY.substring(0, 8) + "...)" : "MISSING ❌");
console.log("🔑 GEMINI KEY:", process.env.GEMINI_API_KEY ? "LOADED (Starts with " + process.env.GEMINI_API_KEY.substring(0, 8) + "...)" : "MISSING ❌");
console.log("------------------------------------------");
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { getDB } = require('./db/database');
const { initSchema } = require('./db/schema');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const jobRoutes = require('./routes/jobs');
const skillRoutes = require('./routes/skills');
const analyticsRoutes = require('./routes/analytics');
const resumeRoutes = require('./routes/resumes');

const app = express();
app.use((req, res, next) => {
  // Content Security Policy to allow self and localhost dev server connections
  res.setHeader('Content-Security-Policy', "default-src 'self'; connect-src 'self' http://localhost:5001; script-src 'self' 'unsafe-inline' http://localhost:5173; style-src 'self' 'unsafe-inline' http://localhost:5173; img-src 'self' data:;");
  next();
});
// Serve well-known files for Chrome DevTools integration
app.use('/.well-known', express.static(path.join(__dirname, '.well-known')));
const PORT = process.env.PORT || 5001;

// ─── PRODUCTION HARDENING ───────────────────────────────────────────────────
// Rate Limiter disabled for local dev stability
app.use(cors({ 
  origin: true, 
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Request Logging Middleware (Observability)
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} - ${req.ip}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/resumes', resumeRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("❌ GLOBAL ERROR:", err.message);
  res.status(err.status || 500).json({ 
    error: 'Backend Error', 
    message: err.message,
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

async function start() {
  await getDB();
  await initSchema();
  app.listen(PORT, () => {
    console.log(`🚀 CareerPilot PROD-READY API running on http://localhost:${PORT}`);
  });
}

start().catch(console.error);

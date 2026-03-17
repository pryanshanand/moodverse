require('dotenv').config()
const express  = require('express')
const cors     = require('cors')
const helmet   = require('helmet')
const morgan   = require('morgan')
const rateLimit = require('express-rate-limit')

const connectDB = require('./config/db')

// ── Route imports ─────────────────────────────────────────────────
const authRoutes    = require('./routes/auth')
const emotionRoutes = require('./routes/emotions')
const recRoutes     = require('./routes/recommendations')
const userRoutes    = require('./routes/users')
const mlRoutes      = require('./routes/ml')

const app = express()

// ── Connect to MongoDB ────────────────────────────────────────────
connectDB()

// ── Security middleware ───────────────────────────────────────────
app.use(helmet())
app.use(cors({
  origin: (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(','),
  credentials: true,
}))

// ── Rate limiting ─────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
})
app.use('/api', limiter)

// ── Body parsing ──────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }))   // 10mb for base64 images
app.use(express.urlencoded({ extended: true }))

// ── Logging ───────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'))
}

// ── Health check ──────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'emotion-backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV,
  })
})

// ── API Routes ────────────────────────────────────────────────────
app.use('/api/auth',            authRoutes)
app.use('/api/emotions',        emotionRoutes)
app.use('/api/recommendations', recRoutes)
app.use('/api/users',           userRoutes)
app.use('/api/ml',              mlRoutes)     // proxy to Flask

// ── 404 handler ───────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` })
})

// ── Global error handler ──────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err)
  const status = err.status || err.statusCode || 500
  res.status(status).json({
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
})

// ── Start server ──────────────────────────────────────────────────
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`\n🚀 Moodwave backend running on http://localhost:${PORT}`)
  console.log(`   ML service: ${process.env.ML_SERVICE_URL || 'http://localhost:8000'}`)
  console.log(`   MongoDB:    ${process.env.MONGODB_URI?.replace(/:\/\/.*@/, '://***@') || 'localhost'}\n`)
})

module.exports = app

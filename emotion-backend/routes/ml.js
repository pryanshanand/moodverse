/**
 * ML Proxy Route
 * Forwards emotion detection requests from the frontend to the Flask service.
 * This means the frontend only needs to talk to ONE backend (Node.js).
 * Node.js talks to Flask internally.
 *
 * Routes:
 *   POST /api/ml/detect/face     → Flask /api/detect/face
 *   POST /api/ml/detect/text     → Flask /api/detect/text
 *   POST /api/ml/detect/voice    → Flask /api/detect/voice
 *   POST /api/ml/detect/combined → Flask /api/detect/combined
 *   GET  /api/ml/health          → Flask /api/health
 */

const express  = require('express')
const axios    = require('axios')
const FormData = require('form-data')
const { optionalAuth } = require('../middleware/auth')

const router  = express.Router()
const ML_URL  = () => process.env.ML_SERVICE_URL || 'http://localhost:8000'

// ── Health ────────────────────────────────────────────────────────
router.get('/health', async (req, res) => {
  try {
    const { data } = await axios.get(`${ML_URL()}/api/health`, { timeout: 5000 })
    res.json(data)
  } catch (err) {
    res.status(503).json({ error: 'ML service unavailable', detail: err.message })
  }
})

// ── Face ──────────────────────────────────────────────────────────
router.post('/detect/face', optionalAuth, async (req, res) => {
  try {
    const { data } = await axios.post(`${ML_URL()}/api/detect/face`, req.body, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 15000,
    })
    res.json(data)
  } catch (err) {
    const status = err.response?.status || 502
    res.status(status).json(err.response?.data || { error: 'ML face detection failed' })
  }
})

// ── Text ──────────────────────────────────────────────────────────
router.post('/detect/text', optionalAuth, async (req, res) => {
  try {
    const { data } = await axios.post(`${ML_URL()}/api/detect/text`, req.body, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 15000,
    })
    res.json(data)
  } catch (err) {
    const status = err.response?.status || 502
    res.status(status).json(err.response?.data || { error: 'ML text detection failed' })
  }
})

// ── Voice ─────────────────────────────────────────────────────────
router.post('/detect/voice', optionalAuth, async (req, res) => {
  // req will have raw multipart — pipe it forward
  try {
    const chunks = []
    req.on('data', c => chunks.push(c))
    req.on('end', async () => {
      const body = Buffer.concat(chunks)
      const { data } = await axios.post(`${ML_URL()}/api/detect/voice`, body, {
        headers: req.headers,
        timeout: 20000,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      })
      res.json(data)
    })
  } catch (err) {
    const status = err.response?.status || 502
    res.status(status).json(err.response?.data || { error: 'ML voice detection failed' })
  }
})

// ── Combined ──────────────────────────────────────────────────────
router.post('/detect/combined', optionalAuth, async (req, res) => {
  try {
    const { data } = await axios.post(`${ML_URL()}/api/detect/combined`, req.body, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 20000,
    })
    res.json(data)
  } catch (err) {
    const status = err.response?.status || 502
    res.status(status).json(err.response?.data || { error: 'ML combined detection failed' })
  }
})

module.exports = router

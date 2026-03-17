const jwt  = require('jsonwebtoken')
const User = require('../models/User')

// ── Verify JWT and attach user to req ─────────────────────────────
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' })
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret')

    // Demo token shortcut (no DB lookup)
    if (decoded.id === 'demo') {
      req.user = { _id: 'demo', name: 'Demo User', email: 'demo@moodwave.app', role: 'user' }
      return next()
    }

    const user = await User.findById(decoded.id).select('-password')
    if (!user) return res.status(401).json({ error: 'User no longer exists' })

    req.user = user
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired, please sign in again' })
    }
    return res.status(401).json({ error: 'Invalid token' })
  }
}

// ── Optional auth (doesn't fail if no token) ──────────────────────
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1]
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret')
      if (decoded.id === 'demo') {
        req.user = { _id: 'demo', name: 'Demo User', email: 'demo@moodwave.app' }
      } else {
        req.user = await User.findById(decoded.id).select('-password')
      }
    }
  } catch { /* ignore */ }
  next()
}

// ── Generate JWT ──────────────────────────────────────────────────
const signToken = (userId) => jwt.sign(
  { id: userId },
  process.env.JWT_SECRET || 'fallback_secret',
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
)

module.exports = { protect, optionalAuth, signToken }

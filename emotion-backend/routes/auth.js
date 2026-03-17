const express  = require('express')
const { body } = require('express-validator')
const User     = require('../models/User')
const { protect, signToken } = require('../middleware/auth')
const validate = require('../middleware/validate')

const router = express.Router()

// ─────────────────────────────────────────────────────────────────
// POST /api/auth/register
// ─────────────────────────────────────────────────────────────────
router.post('/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 80 }),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validate,
  async (req, res) => {
    try {
      const { name, email, password } = req.body

      const existing = await User.findOne({ email })
      if (existing) {
        return res.status(409).json({ error: 'Email already registered' })
      }

      const user  = await User.create({ name, email, password })
      const token = signToken(user._id)

      res.status(201).json({ user: user.toPublic(), token })
    } catch (err) {
      console.error('Register error:', err)
      res.status(500).json({ error: 'Registration failed' })
    }
  }
)

// ─────────────────────────────────────────────────────────────────
// POST /api/auth/login
// ─────────────────────────────────────────────────────────────────
router.post('/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  validate,
  async (req, res) => {
    try {
      const { email, password } = req.body

      const user = await User.findOne({ email }).select('+password')
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ error: 'Invalid email or password' })
      }

      user.lastLogin = new Date()
      await user.save({ validateBeforeSave: false })

      const token = signToken(user._id)
      res.json({ user: user.toPublic(), token })
    } catch (err) {
      console.error('Login error:', err)
      res.status(500).json({ error: 'Login failed' })
    }
  }
)

// ─────────────────────────────────────────────────────────────────
// GET /api/auth/me   — get current user profile
// ─────────────────────────────────────────────────────────────────
router.get('/me', protect, async (req, res) => {
  try {
    // Demo user
    if (req.user._id === 'demo') return res.json({ user: req.user })

    const user = await User.findById(req.user._id)
    if (!user) return res.status(404).json({ error: 'User not found' })
    res.json({ user: user.toPublic() })
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch profile' })
  }
})

// ─────────────────────────────────────────────────────────────────
// PUT /api/auth/me   — update profile / preferences
// ─────────────────────────────────────────────────────────────────
router.put('/me', protect,
  [
    body('name').optional().trim().isLength({ min: 1, max: 80 }),
    body('preferences.defaultModality').optional().isIn(['face','text','voice','combined']),
  ],
  validate,
  async (req, res) => {
    try {
      if (req.user._id === 'demo') return res.json({ user: req.user })

      const allowed = ['name', 'preferences']
      const updates = {}
      allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k] })

      const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true })
      res.json({ user: user.toPublic() })
    } catch (err) {
      res.status(500).json({ error: 'Profile update failed' })
    }
  }
)

// ─────────────────────────────────────────────────────────────────
// POST /api/auth/change-password
// ─────────────────────────────────────────────────────────────────
router.post('/change-password', protect,
  [
    body('currentPassword').notEmpty(),
    body('newPassword').isLength({ min: 6 }),
  ],
  validate,
  async (req, res) => {
    try {
      if (req.user._id === 'demo') return res.status(403).json({ error: 'Demo account' })

      const user = await User.findById(req.user._id).select('+password')
      if (!(await user.comparePassword(req.body.currentPassword))) {
        return res.status(401).json({ error: 'Current password is incorrect' })
      }
      user.password = req.body.newPassword
      await user.save()
      res.json({ message: 'Password updated successfully' })
    } catch (err) {
      res.status(500).json({ error: 'Password change failed' })
    }
  }
)

module.exports = router

const express  = require('express')
const { body } = require('express-validator')
const Emotion  = require('../models/Emotion')
const { protect, optionalAuth } = require('../middleware/auth')
const validate = require('../middleware/validate')

const router = express.Router()

// ─────────────────────────────────────────────────────────────────
// POST /api/emotions   — save a detected emotion
// ─────────────────────────────────────────────────────────────────
router.post('/', protect,
  [
    body('dominantEmotion').isIn(['happy','sad','angry','fear','disgust','surprise','neutral']),
    body('confidence').isFloat({ min: 0, max: 1 }),
    body('detectionMethod').isIn(['face','text','voice','combined']),
    body('moodCluster.clusterId').isInt({ min: 0, max: 4 }),
    body('moodCluster.clusterName').notEmpty(),
  ],
  validate,
  async (req, res) => {
    try {
      if (req.user._id === 'demo') {
        return res.status(201).json({ message: 'Demo mode — emotion not saved', emotion: req.body })
      }

      const emotion = await Emotion.create({ user: req.user._id, ...req.body })
      res.status(201).json({ emotion })
    } catch (err) {
      console.error('Save emotion error:', err)
      res.status(500).json({ error: 'Could not save emotion' })
    }
  }
)

// ─────────────────────────────────────────────────────────────────
// GET /api/emotions   — paginated emotion history
// ─────────────────────────────────────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    if (req.user._id === 'demo') return res.json({ emotions: [], total: 0 })

    const page  = parseInt(req.query.page)  || 1
    const limit = Math.min(parseInt(req.query.limit) || 20, 100)
    const skip  = (page - 1) * limit

    const [emotions, total] = await Promise.all([
      Emotion.find({ user: req.user._id })
        .sort({ detectedAt: -1 })
        .skip(skip).limit(limit)
        .select('-user'),
      Emotion.countDocuments({ user: req.user._id }),
    ])

    res.json({ emotions, total, page, totalPages: Math.ceil(total / limit) })
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch emotion history' })
  }
})

// ─────────────────────────────────────────────────────────────────
// GET /api/emotions/analytics   — aggregated stats for dashboard
// ─────────────────────────────────────────────────────────────────
router.get('/analytics', protect, async (req, res) => {
  try {
    if (req.user._id === 'demo') {
      return res.json({ message: 'No analytics for demo user', data: {} })
    }

    const days = parseInt(req.query.days) || 30
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)

    // Emotion frequency
    const frequencyAgg = await Emotion.aggregate([
      { $match: { user: req.user._id, detectedAt: { $gte: since } } },
      { $group: { _id: '$dominantEmotion', count: { $sum: 1 }, avgConfidence: { $avg: '$confidence' } } },
      { $sort: { count: -1 } },
    ])

    // Daily trend
    const dailyAgg = await Emotion.aggregate([
      { $match: { user: req.user._id, detectedAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$detectedAt' } },
          count: { $sum: 1 },
          avgConfidence: { $avg: '$confidence' },
          mostCommon: { $first: '$dominantEmotion' },
        }
      },
      { $sort: { _id: 1 } },
    ])

    // Mood cluster distribution
    const clusterAgg = await Emotion.aggregate([
      { $match: { user: req.user._id, detectedAt: { $gte: since } } },
      { $group: { _id: '$moodCluster.clusterName', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ])

    // Most used detection method
    const methodAgg = await Emotion.aggregate([
      { $match: { user: req.user._id, detectedAt: { $gte: since } } },
      { $group: { _id: '$detectionMethod', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ])

    const totalDetections = frequencyAgg.reduce((s, e) => s + e.count, 0)
    const dominantOverall = frequencyAgg[0]?._id || 'neutral'

    res.json({
      period: `${days} days`,
      totalDetections,
      dominantEmotion: dominantOverall,
      frequency: frequencyAgg,
      dailyTrend: dailyAgg,
      clusterDistribution: clusterAgg,
      detectionMethods: methodAgg,
    })
  } catch (err) {
    console.error('Analytics error:', err)
    res.status(500).json({ error: 'Could not generate analytics' })
  }
})

// ─────────────────────────────────────────────────────────────────
// DELETE /api/emotions/:id
// ─────────────────────────────────────────────────────────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    if (req.user._id === 'demo') return res.json({ message: 'Demo mode' })
    await Emotion.findOneAndDelete({ _id: req.params.id, user: req.user._id })
    res.json({ message: 'Emotion record deleted' })
  } catch (err) {
    res.status(500).json({ error: 'Delete failed' })
  }
})

module.exports = router

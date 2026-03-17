const express = require('express')
const User    = require('../models/User')
const Emotion = require('../models/Emotion')
const Recommendation = require('../models/Recommendation')
const { protect } = require('../middleware/auth')

const router = express.Router()

// GET /api/users/stats  — summary counts for the dashboard
router.get('/stats', protect, async (req, res) => {
  try {
    if (req.user._id === 'demo') {
      return res.json({ totalDetections: 0, totalRecommendations: 0, mostFrequentEmotion: 'neutral', streak: 0 })
    }

    const [totalDetections, totalRecommendations, emotionFreq] = await Promise.all([
      Emotion.countDocuments({ user: req.user._id }),
      Recommendation.countDocuments({ user: req.user._id }),
      Emotion.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: '$dominantEmotion', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
      ]),
    ])

    res.json({
      totalDetections,
      totalRecommendations,
      mostFrequentEmotion: emotionFreq[0]?._id || 'neutral',
    })
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch stats' })
  }
})

// DELETE /api/users/me  — delete account
router.delete('/me', protect, async (req, res) => {
  try {
    if (req.user._id === 'demo') return res.status(403).json({ error: 'Demo account cannot be deleted' })
    await Promise.all([
      User.findByIdAndDelete(req.user._id),
      Emotion.deleteMany({ user: req.user._id }),
      Recommendation.deleteMany({ user: req.user._id }),
    ])
    res.json({ message: 'Account and all data deleted' })
  } catch (err) {
    res.status(500).json({ error: 'Delete failed' })
  }
})

module.exports = router

const express        = require('express')
const { body }       = require('express-validator')
const Recommendation = require('../models/Recommendation')
const Emotion        = require('../models/Emotion')
const { protect, optionalAuth } = require('../middleware/auth')
const validate       = require('../middleware/validate')
const spotify        = require('../services/spotifyService')
const youtube        = require('../services/youtubeService')
const { getMockContent } = require('../services/mockContent')

const router = express.Router()

// ─────────────────────────────────────────────────────────────────
// POST /api/recommendations
// Body: { mood_cluster: { cluster_id, cluster_name }, dominant_emotion, emotion_id? }
// ─────────────────────────────────────────────────────────────────
router.post('/', optionalAuth,
  [
    body('mood_cluster.cluster_id').isInt({ min: 0, max: 4 }),
    body('mood_cluster.cluster_name').notEmpty(),
  ],
  validate,
  async (req, res) => {
    const { mood_cluster, dominant_emotion, emotion_id } = req.body
    const clusterId = mood_cluster.cluster_id

    let spotifyTracks = [], youtubeVideos = [], source = 'mock'
    let spotifyQuery = '', youtubeQuery = ''

    // ── Try real Spotify ────────────────────────────────────────
    try {
      const result = await spotify.getTracksForCluster(clusterId, 8)
      spotifyTracks = result.tracks
      source = result.source
    } catch (err) {
      console.warn('Spotify unavailable:', err.message)
      // Fall through to mock
    }

    // ── Try real YouTube ────────────────────────────────────────
    try {
      const result = await youtube.getVideosForCluster(clusterId, 4)
      youtubeVideos = result.videos
      youtubeQuery  = result.query
    } catch (err) {
      console.warn('YouTube unavailable:', err.message)
    }

    // ── Fall back to mock if APIs not configured ────────────────
    if (spotifyTracks.length === 0 && youtubeVideos.length === 0) {
      const mock = getMockContent(clusterId)
      spotifyTracks = mock.tracks
      youtubeVideos = mock.videos
      source = 'mock'
    } else if (spotifyTracks.length === 0) {
      spotifyTracks = getMockContent(clusterId).tracks
    } else if (youtubeVideos.length === 0) {
      youtubeVideos = getMockContent(clusterId).videos
    }

    // ── Persist recommendation (if logged in) ───────────────────
    let saved = null
    if (req.user && req.user._id !== 'demo') {
      try {
        saved = await Recommendation.create({
          user:           req.user._id,
          emotion:        emotion_id || null,
          moodCluster:    { clusterId, clusterName: mood_cluster.cluster_name },
          dominantEmotion: dominant_emotion,
          spotifyTracks,
          youtubeVideos,
          spotifyQuery,
          youtubeQuery,
          source,
        })
      } catch (e) {
        console.warn('Could not save recommendation:', e.message)
      }
    }

    res.json({
      recommendationId: saved?._id || null,
      moodCluster: mood_cluster,
      dominantEmotion: dominant_emotion,
      spotifyTracks,
      youtubeVideos,
      source,
    })
  }
)

// ─────────────────────────────────────────────────────────────────
// GET /api/recommendations   — list user's past recommendations
// ─────────────────────────────────────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    if (req.user._id === 'demo') return res.json({ recommendations: [] })

    const limit = Math.min(parseInt(req.query.limit) || 10, 50)
    const recs  = await Recommendation.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('-spotifyTracks -youtubeVideos')   // slim list
    res.json({ recommendations: recs })
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch recommendations' })
  }
})

// ─────────────────────────────────────────────────────────────────
// PATCH /api/recommendations/:id/interact
// Body: { action: 'save_track'|'like_video'|'skip_track', itemId }
// ─────────────────────────────────────────────────────────────────
router.patch('/:id/interact', protect, async (req, res) => {
  try {
    if (req.user._id === 'demo') return res.json({ message: 'Demo mode' })

    const { action, itemId } = req.body
    if (!action || !itemId) return res.status(400).json({ error: 'action and itemId required' })

    const update = {
      save_track:  { $addToSet: { savedTracks:   itemId } },
      like_video:  { $addToSet: { likedVideos:   itemId } },
      skip_track:  { $addToSet: { skippedTracks: itemId } },
    }[action]

    if (!update) return res.status(400).json({ error: 'Invalid action' })

    await Recommendation.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      update
    )
    res.json({ message: `${action} recorded` })
  } catch (err) {
    res.status(500).json({ error: 'Interaction failed' })
  }
})

module.exports = router

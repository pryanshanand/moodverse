const mongoose = require('mongoose')

const trackSchema = new mongoose.Schema({
  spotifyId:   String,
  title:       String,
  artist:      String,
  albumArt:    String,
  previewUrl:  String,
  spotifyUrl:  String,
  duration_ms: Number,
}, { _id: false })

const videoSchema = new mongoose.Schema({
  youtubeId:   String,
  title:       String,
  channelName: String,
  thumbnail:   String,
  url:         String,
  viewCount:   String,
}, { _id: false })

const recommendationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true,
  },
  emotion: {
    type: mongoose.Schema.Types.ObjectId, ref: 'Emotion',
  },

  moodCluster: {
    clusterId:   Number,
    clusterName: String,
  },
  dominantEmotion: String,

  // Spotify content
  spotifyTracks:  [trackSchema],
  spotifyQuery:   String,
  spotifyGenres:  [String],

  // YouTube content
  youtubeVideos:  [videoSchema],
  youtubeQuery:   String,

  // User interactions
  savedTracks:    [String],   // spotifyIds
  likedVideos:    [String],   // youtubeIds
  skippedTracks:  [String],

  // Source
  source: { type: String, enum: ['spotify', 'mock', 'youtube', 'mixed'], default: 'mock' },

  createdAt: { type: Date, default: Date.now, index: true },
}, { timestamps: true })

recommendationSchema.index({ user: 1, createdAt: -1 })

module.exports = mongoose.model('Recommendation', recommendationSchema)

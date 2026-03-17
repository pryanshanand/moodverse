const mongoose = require('mongoose')

const emotionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', required: true, index: true,
  },

  // Core detection result
  dominantEmotion: {
    type: String,
    enum: ['happy','sad','angry','fear','disgust','surprise','neutral'],
    required: true,
  },
  confidence: { type: Number, min: 0, max: 1, required: true },
  scores: {
    happy:    { type: Number, default: 0 },
    sad:      { type: Number, default: 0 },
    angry:    { type: Number, default: 0 },
    fear:     { type: Number, default: 0 },
    disgust:  { type: Number, default: 0 },
    surprise: { type: Number, default: 0 },
    neutral:  { type: Number, default: 0 },
  },

  // K-Means cluster from Semester 1
  moodCluster: {
    clusterId:   { type: Number, required: true },
    clusterName: { type: String, required: true },
    valence:     { type: String, enum: ['positive','neutral','negative'] },
    arousal:     { type: String, enum: ['high','low','medium'] },
  },

  // Source
  detectionMethod: {
    type: String,
    enum: ['face','text','voice','combined'],
    required: true,
  },

  // Optional: what text / context triggered this
  inputText: { type: String, default: null, maxlength: 1000 },
  mlMethod:  { type: String, default: null },   // e.g. 'transformers', 'random_forest'

  // Recommendation generated from this emotion (ref)
  recommendation: {
    type: mongoose.Schema.Types.ObjectId, ref: 'Recommendation', default: null,
  },

  detectedAt: { type: Date, default: Date.now, index: true },
}, { timestamps: true })

// Compound index for user history queries
emotionSchema.index({ user: 1, detectedAt: -1 })

module.exports = mongoose.model('Emotion', emotionSchema)

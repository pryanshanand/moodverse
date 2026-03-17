/**
 * Seed script — creates a demo user + sample emotion history
 * Run: node scripts/seed.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') })
const mongoose = require('mongoose')
const User     = require('../models/User')
const Emotion  = require('../models/Emotion')

const EMOTIONS = ['happy','neutral','sad','angry','fear','surprise','disgust']
const METHODS  = ['face','text','voice']
const CLUSTERS = [
  { clusterId: 0, clusterName: 'Energetic',   valence: 'positive', arousal: 'high' },
  { clusterId: 1, clusterName: 'Calm',         valence: 'neutral',  arousal: 'low'  },
  { clusterId: 2, clusterName: 'Melancholic',  valence: 'negative', arousal: 'low'  },
  { clusterId: 3, clusterName: 'Tense',        valence: 'negative', arousal: 'high' },
  { clusterId: 4, clusterName: 'Anxious',      valence: 'negative', arousal: 'high' },
]
const EMOTION_CLUSTER_MAP = { happy:0,surprise:0,neutral:1,sad:2,angry:3,disgust:3,fear:4 }

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/moodwave')
  console.log('Connected to MongoDB')

  // Remove existing demo data
  const existing = await User.findOne({ email: 'demo@moodwave.app' })
  if (existing) {
    await Emotion.deleteMany({ user: existing._id })
    await User.deleteOne({ _id: existing._id })
    console.log('Removed old demo user')
  }

  // Create demo user
  const user = await User.create({
    name: 'Demo User',
    email: 'demo@moodwave.app',
    password: 'demo1234',
  })
  console.log('Created demo user:', user.email)

  // Generate 30 days of random emotion history
  const now = Date.now()
  const emotionDocs = []

  for (let i = 29; i >= 0; i--) {
    const detectionsPerDay = Math.floor(Math.random() * 4) + 1
    for (let j = 0; j < detectionsPerDay; j++) {
      const emotion  = EMOTIONS[Math.floor(Math.random() * EMOTIONS.length)]
      const cid      = EMOTION_CLUSTER_MAP[emotion]
      const cluster  = CLUSTERS[cid]
      const scores   = {}
      let remaining  = 1
      EMOTIONS.forEach((e, idx) => {
        if (idx === EMOTIONS.length - 1) { scores[e] = Math.max(0, remaining); return }
        const s = idx === EMOTIONS.indexOf(emotion) ? 0.45 + Math.random() * 0.4 : Math.random() * 0.1
        scores[e] = Math.min(s, remaining)
        remaining -= scores[e]
      })

      emotionDocs.push({
        user:            user._id,
        dominantEmotion: emotion,
        confidence:      scores[emotion],
        scores,
        moodCluster:     cluster,
        detectionMethod: METHODS[Math.floor(Math.random() * METHODS.length)],
        detectedAt:      new Date(now - i * 86400000 - j * 3600000),
      })
    }
  }

  await Emotion.insertMany(emotionDocs)
  console.log(`Created ${emotionDocs.length} emotion records`)

  console.log('\n✅ Seed complete!')
  console.log('   Demo login: demo@moodwave.app / demo1234')
  process.exit(0)
}

seed().catch(err => { console.error(err); process.exit(1) })

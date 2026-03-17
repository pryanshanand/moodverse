const mongoose = require('mongoose')
const bcrypt   = require('bcryptjs')

const userSchema = new mongoose.Schema({
  name: {
    type: String, required: true, trim: true, maxlength: 80,
  },
  email: {
    type: String, required: true, unique: true,
    lowercase: true, trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email address'],
  },
  password: {
    type: String, required: true, minlength: 6, select: false,
  },
  avatar: { type: String, default: null },

  // Spotify OAuth
  spotifyId:           { type: String, default: null },
  spotifyAccessToken:  { type: String, default: null, select: false },
  spotifyRefreshToken: { type: String, default: null, select: false },
  spotifyTokenExpiry:  { type: Date,   default: null },

  // Preferences
  preferences: {
    defaultModality:  { type: String, enum: ['face','text','voice','combined'], default: 'face' },
    favoriteGenres:   [String],
    contentLanguage:  { type: String, default: 'en' },
    wellnessReminders:{ type: Boolean, default: true },
  },

  role:      { type: String, enum: ['user','admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date, default: null },
}, { timestamps: true })

// ── Hash password before save ─────────────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

// ── Compare password ──────────────────────────────────────────────
userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

// ── Strip sensitive fields ────────────────────────────────────────
userSchema.methods.toPublic = function () {
  const obj = this.toObject()
  delete obj.password
  delete obj.spotifyAccessToken
  delete obj.spotifyRefreshToken
  return obj
}

userSchema.index({ email: 1 })

module.exports = mongoose.model('User', userSchema)

import { create } from 'zustand'

const EMOTION_COLORS = {
  happy:    { color: '#ffd60a', cluster: 'Energetic',   emoji: '😄' },
  surprise: { color: '#ffd60a', cluster: 'Energetic',   emoji: '😲' },
  neutral:  { color: '#56cfe1', cluster: 'Calm',        emoji: '😐' },
  sad:      { color: '#6a8caf', cluster: 'Melancholic', emoji: '😢' },
  angry:    { color: '#ff4d6d', cluster: 'Tense',       emoji: '😠' },
  disgust:  { color: '#ff4d6d', cluster: 'Tense',       emoji: '🤢' },
  fear:     { color: '#9b5de5', cluster: 'Anxious',     emoji: '😨' },
}

export const useStore = create((set, get) => ({
  // ── Auth ──────────────────────────────────────────────────────────
  user: JSON.parse(localStorage.getItem('moodwave_user') || 'null'),
  token: localStorage.getItem('moodwave_token') || null,

  setAuth: (user, token) => {
    localStorage.setItem('moodwave_user', JSON.stringify(user))
    localStorage.setItem('moodwave_token', token)
    set({ user, token })
  },
  logout: () => {
    localStorage.removeItem('moodwave_user')
    localStorage.removeItem('moodwave_token')
    set({ user: null, token: null, currentEmotion: null })
  },

  // ── Emotion ───────────────────────────────────────────────────────
  currentEmotion: null,       // { dominant_emotion, confidence, scores, mood_cluster }
  emotionHistory: [],
  activeModality: 'face',     // 'face' | 'text' | 'voice' | 'combined'

  setEmotion: (result) => {
    const emotion = result.dominant_emotion
    const meta = EMOTION_COLORS[emotion] || EMOTION_COLORS.neutral
    const enriched = { ...result, ...meta, timestamp: new Date().toISOString() }
    set((state) => ({
      currentEmotion: enriched,
      emotionHistory: [enriched, ...state.emotionHistory].slice(0, 50),
    }))
  },
  setActiveModality: (m) => set({ activeModality: m }),
  clearEmotion: () => set({ currentEmotion: null }),

  // ── Recommendations ───────────────────────────────────────────────
  recommendations: null,
  loadingRecs: false,
  setRecommendations: (recs) => set({ recommendations: recs }),
  setLoadingRecs: (v) => set({ loadingRecs: v }),

  // ── Helpers ───────────────────────────────────────────────────────
  getEmotionMeta: (emotion) => EMOTION_COLORS[emotion] || EMOTION_COLORS.neutral,
  EMOTION_COLORS,
}))

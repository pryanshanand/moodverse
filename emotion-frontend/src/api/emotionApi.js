import axios from 'axios'

// ── ML microservice (Flask on :8000, proxied via /api/ml) ──────────
const ml = axios.create({ baseURL: import.meta.env.VITE_ML_API_URL || '/api/ml' })

// ── Node.js backend (Express on :5000, proxied via /api) ───────────
const api = axios.create({ baseURL: import.meta.env.VITE_BACKEND_API_URL || '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('moodwave_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Emotion Detection ──────────────────────────────────────────────

export async function detectFaceEmotion(base64Image) {
  const { data } = await ml.post('/detect/face', { image: base64Image })
  return data
}

export async function detectTextEmotion(text) {
  const { data } = await ml.post('/detect/text', { text })
  return data
}

export async function detectVoiceEmotion(audioBlob) {
  const formData = new FormData()
  formData.append('audio', audioBlob, 'recording.wav')
  const { data } = await ml.post('/detect/voice', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function detectCombinedEmotion(payload) {
  const { data } = await ml.post('/detect/combined', payload)
  return data
}

export async function checkMLHealth() {
  const { data } = await ml.get('/health')
  return data
}

// ── Auth (Node backend) ────────────────────────────────────────────

export async function register(name, email, password) {
  const { data } = await api.post('/auth/register', { name, email, password })
  return data
}

export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password })
  return data
}

// ── Recommendations ────────────────────────────────────────────────

export async function getRecommendations(moodCluster) {
  const { data } = await api.post('/recommendations', { mood_cluster: moodCluster })
  return data
}

// ── Emotion History (persisted) ────────────────────────────────────

export async function saveEmotion(emotionData) {
  const { data } = await api.post('/emotions', emotionData)
  return data
}

export async function getEmotionHistory(limit = 30) {
  const { data } = await api.get(`/emotions?limit=${limit}`)
  return data
}

import React, { useState, useRef, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Webcam from 'react-webcam'
import { useStore } from '../store/useStore'
import EmotionOrb from '../components/EmotionOrb'
import { detectFaceEmotion, detectTextEmotion, detectVoiceEmotion } from '../api/emotionApi'
import toast from 'react-hot-toast'

const TABS = [
  { id: 'face',  label: '👁  Face',  desc: 'Webcam reads your expression' },
  { id: 'text',  label: '✍️  Text',  desc: 'Describe how you feel' },
  { id: 'voice', label: '🎙  Voice', desc: 'Speak and we listen' },
]

const SCORE_LABELS = {
  happy: '😄', sad: '😢', angry: '😠',
  fear: '😨', surprise: '😲', disgust: '🤢', neutral: '😐',
}

export default function DetectPage() {
  const { currentEmotion, setEmotion, activeModality, setActiveModality } = useStore()
  const [loading, setLoading] = useState(false)
  const [text, setText] = useState('')
  const [recording, setRecording] = useState(false)
  const [camReady, setCamReady] = useState(false)

  const webcamRef   = useRef(null)
  const mediaRecRef = useRef(null)
  const chunksRef   = useRef([])
  const navigate    = useNavigate()

  // ── Face detection ─────────────────────────────────────────────
  const handleFaceDetect = useCallback(async () => {
    if (!webcamRef.current) return toast.error('Webcam not ready')
    setLoading(true)
    try {
      const screenshot = webcamRef.current.getScreenshot()
      if (!screenshot) throw new Error('Could not capture image')
      // Strip data:image/jpeg;base64, prefix
      const base64 = screenshot.split(',')[1]
      const result = await detectFaceEmotion(base64)
      setEmotion(result)
      toast.success(`Detected: ${result.dominant_emotion}`)
    } catch (e) {
      toast.error(e.response?.data?.error || e.message || 'Detection failed')
    } finally {
      setLoading(false)
    }
  }, [setEmotion])

  // ── Text detection ─────────────────────────────────────────────
  const handleTextDetect = async () => {
    if (!text.trim()) return toast.error('Enter some text first')
    setLoading(true)
    try {
      const result = await detectTextEmotion(text.trim())
      setEmotion(result)
      toast.success(`Detected: ${result.dominant_emotion}`)
    } catch (e) {
      toast.error(e.response?.data?.error || 'Detection failed')
    } finally {
      setLoading(false)
    }
  }

  // ── Voice recording ────────────────────────────────────────────
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      chunksRef.current = []
      const mr = new MediaRecorder(stream)
      mr.ondataavailable = (e) => chunksRef.current.push(e.data)
      mr.onstop = async () => {
        stream.getTracks().forEach(t => t.stop())
        const blob = new Blob(chunksRef.current, { type: 'audio/wav' })
        setLoading(true)
        try {
          const result = await detectVoiceEmotion(blob)
          setEmotion(result)
          toast.success(`Detected: ${result.dominant_emotion}`)
        } catch (e) {
          toast.error(e.response?.data?.error || 'Voice detection failed')
        } finally {
          setLoading(false)
        }
      }
      mr.start()
      mediaRecRef.current = mr
      setRecording(true)
    } catch {
      toast.error('Microphone access denied')
    }
  }

  const stopRecording = () => {
    mediaRecRef.current?.stop()
    setRecording(false)
  }

  const accentColor = currentEmotion?.color || 'var(--accent)'

  return (
    <div className="page" style={{ paddingTop: 80 }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: 38, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 8 }}>
            How are you{' '}
            <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: accentColor, transition: 'color 0.5s' }}>
              feeling?
            </span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>
            Choose a detection method below. Your emotion will shape your music recommendations.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>

          {/* Left: Detection panel */}
          <div>
            {/* Tabs */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
              {TABS.map(({ id, label }) => (
                <button key={id} onClick={() => setActiveModality(id)} style={{
                  padding: '10px 20px', borderRadius: 99, border: 'none', cursor: 'pointer',
                  fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 13,
                  transition: 'all 0.25s',
                  background: activeModality === id ? accentColor : 'rgba(255,255,255,0.06)',
                  color: activeModality === id ? 'var(--bg)' : 'var(--text-secondary)',
                  boxShadow: activeModality === id ? `0 0 20px ${accentColor}50` : 'none',
                }}>
                  {label}
                </button>
              ))}
            </div>

            {/* Panel */}
            <div className="glass" style={{ borderRadius: 20, padding: 28, minHeight: 340 }}>

              {/* ── FACE ── */}
              {activeModality === 'face' && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
                  <div style={{
                    width: '100%', maxWidth: 440, aspectRatio: '4/3',
                    borderRadius: 14, overflow: 'hidden',
                    border: `2px solid ${camReady ? accentColor + '50' : 'var(--border)'}`,
                    background: 'rgba(0,0,0,0.4)',
                    transition: 'border-color 0.4s',
                    position: 'relative',
                  }}>
                    <Webcam
                      ref={webcamRef}
                      screenshotFormat="image/jpeg"
                      videoConstraints={{ width: 640, height: 480, facingMode: 'user' }}
                      onUserMedia={() => setCamReady(true)}
                      onUserMediaError={() => toast.error('Camera access denied')}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    {!camReady && (
                      <div style={{
                        position: 'absolute', inset: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexDirection: 'column', gap: 12, color: 'var(--text-muted)',
                      }}>
                        <div className="spinner" style={{ width: 30, height: 30 }} />
                        <span style={{ fontSize: 13 }}>Starting camera…</span>
                      </div>
                    )}
                  </div>
                  <button className="btn btn-primary" onClick={handleFaceDetect}
                    disabled={loading || !camReady}
                    style={{ padding: '13px 36px', fontSize: 14, borderRadius: 12 }}>
                    {loading ? <><span className="spinner" /> Analyzing…</> : '📸 Capture & Detect'}
                  </button>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Your camera feed is processed locally and never stored.
                  </p>
                </div>
              )}

              {/* ── TEXT ── */}
              {activeModality === 'text' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    Express yourself
                  </label>
                  <textarea
                    className="input"
                    rows={6}
                    placeholder="Write about your day, how you're feeling, what's on your mind…"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    style={{ resize: 'vertical', lineHeight: 1.7 }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{text.length} chars</span>
                    <button className="btn btn-primary" onClick={handleTextDetect}
                      disabled={loading || !text.trim()}
                      style={{ padding: '11px 28px', fontSize: 13, borderRadius: 10 }}>
                      {loading ? <><span className="spinner" /> Analyzing…</> : '🔍 Analyze mood'}
                    </button>
                  </div>
                  {/* Quick prompts */}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {['I feel great today!', 'I am really stressed out', 'Feeling kind of sad', 'Super energized!'].map(p => (
                      <button key={p} onClick={() => setText(p)} style={{
                        padding: '5px 12px', borderRadius: 99, fontSize: 11, fontWeight: 600,
                        background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)',
                        color: 'var(--text-muted)', cursor: 'pointer',
                        fontFamily: 'var(--font-display)',
                        transition: 'all 0.15s',
                      }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-glow)'}
                        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                      >{p}</button>
                    ))}
                  </div>
                </div>
              )}

              {/* ── VOICE ── */}
              {activeModality === 'voice' && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, padding: '20px 0' }}>
                  <div style={{
                    width: 120, height: 120, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: recording
                      ? `radial-gradient(circle, ${accentColor}30, transparent)`
                      : 'rgba(255,255,255,0.05)',
                    border: `2px solid ${recording ? accentColor : 'var(--border)'}`,
                    fontSize: 44,
                    transition: 'all 0.3s',
                    animation: recording ? 'orb-drift 1s ease-in-out infinite alternate' : 'none',
                    boxShadow: recording ? `0 0 40px ${accentColor}40` : 'none',
                  }}>
                    🎙
                  </div>

                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>
                      {recording ? 'Recording…' : loading ? 'Analyzing audio…' : 'Ready to record'}
                    </p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                      {recording ? 'Press stop when you\'re done speaking' : 'Click record, speak naturally for a few seconds'}
                    </p>
                  </div>

                  {recording ? (
                    <button className="btn btn-danger" onClick={stopRecording} style={{ padding: '13px 36px', fontSize: 14, borderRadius: 12 }}>
                      ⏹ Stop recording
                    </button>
                  ) : (
                    <button className="btn btn-primary" onClick={startRecording}
                      disabled={loading}
                      style={{ padding: '13px 36px', fontSize: 14, borderRadius: 12 }}>
                      {loading ? <><span className="spinner" /> Analyzing…</> : '🔴 Start recording'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Result panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {currentEmotion ? (
              <>
                <div className="glass" style={{ borderRadius: 20, padding: 24, textAlign: 'center' }}>
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                    <EmotionOrb emotion={currentEmotion} size={140} />
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>
                    Detected emotion
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: accentColor, transition: 'color 0.5s', marginBottom: 4 }}>
                    {currentEmotion.emoji} {currentEmotion.dominant_emotion}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                    {(currentEmotion.confidence * 100).toFixed(0)}% confidence · {currentEmotion.cluster}
                  </div>

                  {/* Score bars */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'left' }}>
                    {Object.entries(currentEmotion.scores || {})
                      .sort(([,a],[,b]) => b - a)
                      .map(([emotion, score]) => (
                        <div key={emotion}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 3 }}>
                            <span style={{ color: 'var(--text-secondary)' }}>
                              {SCORE_LABELS[emotion] || ''} {emotion}
                            </span>
                            <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                              {(score * 100).toFixed(0)}%
                            </span>
                          </div>
                          <div style={{ height: 4, borderRadius: 99, background: 'rgba(255,255,255,0.06)' }}>
                            <div style={{
                              height: '100%', borderRadius: 99,
                              width: `${score * 100}%`,
                              background: emotion === currentEmotion.dominant_emotion ? accentColor : 'rgba(255,255,255,0.15)',
                              transition: 'width 0.6s cubic-bezier(0.34,1.56,0.64,1)',
                            }} />
                          </div>
                        </div>
                    ))}
                  </div>
                </div>

                <button className="btn btn-primary" onClick={() => navigate('/recs')}
                  style={{ width: '100%', justifyContent: 'center', padding: '13px', borderRadius: 12, fontSize: 14 }}>
                  🎵 Get recommendations →
                </button>
              </>
            ) : (
              <div className="glass" style={{
                borderRadius: 20, padding: 32, textAlign: 'center',
                color: 'var(--text-muted)', minHeight: 300,
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', gap: 14,
              }}>
                <div style={{ fontSize: 48 }}>〜</div>
                <p style={{ fontSize: 14 }}>Your emotion result will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

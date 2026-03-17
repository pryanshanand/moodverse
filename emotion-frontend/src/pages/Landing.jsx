import React from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store/useStore'
import EmotionOrb from '../components/EmotionOrb'

const FEATURES = [
  { icon: '👁', title: 'Facial Detection', desc: 'Real-time CNN reads your expression via webcam' },
  { icon: '✍️', title: 'Text Sentiment', desc: 'Journal how you feel; NLP understands the nuance' },
  { icon: '🎙', title: 'Voice Analysis', desc: 'Acoustic features reveal what words often hide' },
  { icon: '🎵', title: 'Music that fits', desc: 'Spotify & YouTube matched to your exact mood cluster' },
]

const MOODS = [
  { name: 'Energetic', color: '#ffd60a', emoji: '⚡' },
  { name: 'Calm',      color: '#56cfe1', emoji: '🌊' },
  { name: 'Melancholic', color: '#6a8caf', emoji: '🌧' },
  { name: 'Tense',     color: '#ff4d6d', emoji: '🔥' },
  { name: 'Anxious',   color: '#9b5de5', emoji: '🌀' },
]

export default function Landing() {
  const { user } = useStore()
  const mockEmotion = { cluster: 'Energetic', confidence: 0.8 }

  return (
    <div className="page">
      {/* Hero ─────────────────────────────────────────────────── */}
      <section style={{
        minHeight: '100vh',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '100px 24px 60px',
        textAlign: 'center',
        gap: 40,
      }}>
        <EmotionOrb emotion={mockEmotion} size={200} />

        <div style={{ maxWidth: 680 }}>


          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(48px, 8vw, 88px)',
            fontWeight: 800,
            lineHeight: 1.0,
            letterSpacing: '-0.04em',
            marginBottom: 24,
          }}>
            Music that <br />
            <span style={{
              fontFamily: 'var(--font-serif)',
              fontStyle: 'italic',
              background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>feels</span> you
          </h1>

          <p style={{
            fontSize: 18, color: 'var(--text-secondary)',
            lineHeight: 1.7, maxWidth: 520, margin: '0 auto 40px',
          }}>
            Multi-modal emotion detection — face, voice, text — fused into
            personalised Spotify playlists and YouTube content in real time.
          </p>

          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to={user ? '/detect' : '/auth'} className="btn btn-primary" style={{ fontSize: 15, padding: '14px 32px' }}>
              {user ? 'Detect my mood →' : 'Start for free →'}
            </Link>
            <Link to="/detect" className="btn btn-ghost" style={{ fontSize: 15, padding: '14px 32px' }}>
              Try without signing in
            </Link>
          </div>
        </div>
      </section>

      {/* Mood clusters ────────────────────────────────────────── */}
      <section style={{ padding: '80px 24px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{
          textAlign: 'center', fontSize: 13, fontWeight: 700,
          letterSpacing: '0.12em', textTransform: 'uppercase',
          color: 'var(--text-muted)', marginBottom: 32,
        }}>5 mood clusters · derived from K-Means</h2>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          {MOODS.map(({ name, color, emoji }) => (
            <div key={name} style={{
              padding: '14px 24px',
              borderRadius: 'var(--radius)',
              background: `${color}10`,
              border: `1px solid ${color}30`,
              display: 'flex', alignItems: 'center', gap: 10,
              transition: 'transform 0.2s, box-shadow 0.2s',
              cursor: 'default',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 0 30px ${color}30` }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)';   e.currentTarget.style.boxShadow = 'none' }}
            >
              <span style={{ fontSize: 22 }}>{emoji}</span>
              <span style={{ fontWeight: 700, color, fontSize: 14 }}>{name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Feature grid ─────────────────────────────────────────── */}
      <section style={{ padding: '40px 24px 120px', maxWidth: 900, margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 16,
        }}>
          {FEATURES.map(({ icon, title, desc }) => (
            <div key={title} className="glass glass-hover" style={{
              padding: '28px 24px', borderRadius: 'var(--radius)',
            }}>
              <div style={{ fontSize: 30, marginBottom: 14 }}>{icon}</div>
              <div style={{ fontWeight: 700, marginBottom: 8, fontSize: 15 }}>{title}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.6 }}>{desc}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

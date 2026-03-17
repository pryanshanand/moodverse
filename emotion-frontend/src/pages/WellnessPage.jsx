import React, { useState, useEffect, useRef } from 'react'
import { useStore } from '../store/useStore'

const QUOTES = [
  { text: "You don't have to control your thoughts. You just have to stop letting them control you.", author: "Dan Millman" },
  { text: "Even the darkest night will end and the sun will rise.", author: "Victor Hugo" },
  { text: "You are allowed to be both a masterpiece and a work in progress simultaneously.", author: "Sophia Bush" },
  { text: "What lies behind us and what lies before us are tiny matters compared to what lies within us.", author: "Ralph Waldo Emerson" },
  { text: "The present moment always will have been.", author: "Eckhart Tolle" },
]

const BREATHING_PHASES = [
  { label: 'Inhale', duration: 4000,  color: '#56cfe1', scale: 1.4 },
  { label: 'Hold',   duration: 7000,  color: '#9b5de5', scale: 1.4 },
  { label: 'Exhale', duration: 8000,  color: '#ffd60a', scale: 1.0 },
]

function BreathingExercise() {
  const [running, setRunning] = useState(false)
  const [phase, setPhase]     = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [cycle, setCycle]     = useState(0)
  const timerRef = useRef(null)
  const tickRef  = useRef(null)

  const current = BREATHING_PHASES[phase]

  const start = () => {
    setRunning(true)
    setPhase(0)
    setSeconds(BREATHING_PHASES[0].duration / 1000)
    setCycle(1)
  }

  const stop = () => {
    setRunning(false)
    clearTimeout(timerRef.current)
    clearInterval(tickRef.current)
  }

  useEffect(() => {
    if (!running) return
    const dur = BREATHING_PHASES[phase].duration

    let remaining = dur / 1000
    setSeconds(remaining)
    tickRef.current = setInterval(() => {
      remaining -= 1
      setSeconds(remaining)
    }, 1000)

    timerRef.current = setTimeout(() => {
      clearInterval(tickRef.current)
      const next = (phase + 1) % BREATHING_PHASES.length
      if (next === 0) setCycle(c => c + 1)
      setPhase(next)
    }, dur)

    return () => { clearTimeout(timerRef.current); clearInterval(tickRef.current) }
  }, [running, phase])

  return (
    <div style={{ textAlign: 'center' }}>
      <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>4-7-8 Breathing</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 32 }}>
        Inhale 4s · Hold 7s · Exhale 8s — reduces anxiety in minutes
      </p>

      {/* Orb */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
        <div style={{
          width: 160, height: 160, borderRadius: '50%',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          background: running ? `radial-gradient(circle, ${current.color}30, transparent)` : 'rgba(255,255,255,0.04)',
          border: `2px solid ${running ? current.color : 'var(--border)'}`,
          transition: `transform ${current?.duration || 400}ms ease-in-out, border-color 0.4s, box-shadow 0.4s`,
          transform: running ? `scale(${current.scale})` : 'scale(1)',
          boxShadow: running ? `0 0 50px ${current.color}40` : 'none',
        }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: running ? current.color : 'var(--text-muted)', transition: 'color 0.4s' }}>
            {running ? current.label : 'Ready'}
          </div>
          {running && (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 700, color: current.color }}>
              {seconds}
            </div>
          )}
        </div>
      </div>

      {running && (
        <div style={{ marginBottom: 20, color: 'var(--text-secondary)', fontSize: 13 }}>
          Cycle {cycle}
        </div>
      )}

      <button className={`btn ${running ? 'btn-danger' : 'btn-primary'}`}
        onClick={running ? stop : start}
        style={{ padding: '12px 32px', fontSize: 14, borderRadius: 12 }}>
        {running ? '⏹ Stop' : '▶ Start exercise'}
      </button>
    </div>
  )
}

export default function WellnessPage() {
  const { currentEmotion } = useStore()
  const [quoteIdx, setQuoteIdx] = useState(0)
  const quote = QUOTES[quoteIdx]
  const accentColor = currentEmotion?.color || 'var(--accent)'

  const RESOURCES = [
    { name: 'iCall Helpline (India)', detail: '9152987821 · Mon–Sat 8am–10pm', color: '#56cfe1', icon: '📞' },
    { name: 'Vandrevala Foundation', detail: '1860-2662-345 · 24/7', color: '#9b5de5', icon: '🆘' },
    { name: 'NIMHANS Helpline', detail: '080-46110007', color: '#ffd60a', icon: '🏥' },
  ]

  return (
    <div className="page" style={{ paddingTop: 80 }}>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
        <h1 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 6 }}>
          Wellness{' '}
          <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: accentColor }}>
            Studio
          </span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 40 }}>
          Tools to support your emotional wellbeing
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>

          {/* Breathing */}
          <div className="glass" style={{ borderRadius: 20, padding: 32 }}>
            <BreathingExercise />
          </div>

          {/* Quote */}
          <div className="glass" style={{ borderRadius: 20, padding: 32, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Daily Reflection</h3>
              <div style={{
                fontSize: 20, fontFamily: 'var(--font-serif)', fontStyle: 'italic',
                lineHeight: 1.6, color: 'var(--text-primary)', marginBottom: 20,
              }}>
                "{quote.text}"
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                — {quote.author}
              </div>
            </div>
            <button className="btn btn-ghost"
              onClick={() => setQuoteIdx((i) => (i + 1) % QUOTES.length)}
              style={{ marginTop: 24, width: '100%', justifyContent: 'center', fontSize: 13 }}>
              Next quote ✨
            </button>
          </div>
        </div>

        {/* Mindfulness tips */}
        <div className="glass" style={{ borderRadius: 20, padding: 28, marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 18 }}>
            {currentEmotion ? `Tips for ${currentEmotion.cluster} mood` : 'Mindfulness Tips'}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {[
              { icon: '🧘', title: 'Meditate', desc: '5 minutes of mindful breathing' },
              { icon: '🚶', title: 'Walk', desc: 'A short walk resets your nervous system' },
              { icon: '📓', title: 'Journal', desc: 'Write 3 things you\'re grateful for' },
              { icon: '💧', title: 'Hydrate', desc: 'Dehydration amplifies negative emotion' },
              { icon: '🛌', title: 'Rest', desc: 'Sleep is the most powerful mood regulator' },
              { icon: '🌿', title: 'Nature', desc: 'Even a plant nearby reduces cortisol' },
            ].map(({ icon, title, desc }) => (
              <div key={title} style={{
                padding: '16px', borderRadius: 12,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{title}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 12, lineHeight: 1.5 }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Crisis resources */}
        <div className="glass" style={{ borderRadius: 20, padding: 28 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>🆘 Need immediate support?</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20 }}>
            These are free, confidential mental health resources in India.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {RESOURCES.map(({ name, detail, color, icon }) => (
              <div key={name} style={{
                padding: '14px 18px', borderRadius: 10,
                background: `${color}10`, border: `1px solid ${color}25`,
                display: 'flex', alignItems: 'center', gap: 14,
              }}>
                <span style={{ fontSize: 22 }}>{icon}</span>
                <div>
                  <div style={{ fontWeight: 700, color, fontSize: 14 }}>{name}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{detail}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

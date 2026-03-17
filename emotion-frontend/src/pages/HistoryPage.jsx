import React from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store/useStore'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar, Cell,
} from 'recharts'

const EMOTION_ORDER = ['happy', 'surprise', 'neutral', 'fear', 'sad', 'disgust', 'angry']

function formatTime(iso) {
  const d = new Date(iso)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function EmotionBadge({ emotion, color, emoji }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '4px 12px', borderRadius: 99,
      fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
      background: `${color}18`, color, border: `1px solid ${color}30`,
    }}>
      {emoji} {emotion}
    </span>
  )
}

export default function HistoryPage() {
  const { emotionHistory, EMOTION_COLORS } = useStore()

  // Build chart data
  const chartData = emotionHistory.slice(0, 20).reverse().map((e, i) => ({
    time: formatTime(e.timestamp),
    confidence: Math.round(e.confidence * 100),
    emotion: e.dominant_emotion,
    color: e.color,
  }))

  // Frequency count
  const freqMap = emotionHistory.reduce((acc, e) => {
    acc[e.dominant_emotion] = (acc[e.dominant_emotion] || 0) + 1
    return acc
  }, {})
  const freqData = Object.entries(freqMap)
    .sort(([,a],[,b]) => b - a)
    .map(([emotion, count]) => ({
      emotion, count,
      color: EMOTION_COLORS[emotion]?.color || '#56cfe1',
      emoji: EMOTION_COLORS[emotion]?.emoji || '',
    }))

  if (emotionHistory.length === 0) {
    return (
      <div className="page" style={{ paddingTop: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center', maxWidth: 380 }}>
          <div style={{ fontSize: 60, marginBottom: 20 }}>📊</div>
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 12 }}>No history yet</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>
            Start detecting your emotions to build a personal emotion timeline.
          </p>
          <Link to="/detect" className="btn btn-primary" style={{ fontSize: 14, padding: '13px 28px' }}>
            Start detecting →
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page" style={{ paddingTop: 80 }}>
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '40px 24px' }}>
        <h1 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 6 }}>
          Emotion History
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 36 }}>
          {emotionHistory.length} detection{emotionHistory.length !== 1 ? 's' : ''} this session
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 28 }}>

          {/* Confidence over time */}
          <div className="glass" style={{ borderRadius: 20, padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Confidence over time</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Detection confidence %</p>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="confGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"   stopColor="var(--accent)" stopOpacity={0.3} />
                    <stop offset="95%"  stopColor="var(--accent)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="time" tick={{ fill: '#4a5568', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0,100]} tick={{ fill: '#4a5568', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'rgba(8,13,26,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 12 }}
                  labelStyle={{ color: '#8892b0' }}
                  itemStyle={{ color: 'var(--accent)' }}
                />
                <Area type="monotone" dataKey="confidence" stroke="var(--accent)" strokeWidth={2} fill="url(#confGrad)" dot={{ r: 3, fill: 'var(--accent)' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Emotion frequency */}
          <div className="glass" style={{ borderRadius: 20, padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Emotion frequency</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>How often each emotion appeared</p>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={freqData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="emotion" tick={{ fill: '#4a5568', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#4a5568', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'rgba(8,13,26,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 12 }}
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                />
                <Bar dataKey="count" radius={[6,6,0,0]}>
                  {freqData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Timeline */}
        <div className="glass" style={{ borderRadius: 20, padding: 24 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 20 }}>Timeline</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {emotionHistory.slice(0, 15).map((e, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 16,
                padding: '12px 16px', borderRadius: 10,
                background: i === 0 ? `${e.color}10` : 'rgba(255,255,255,0.02)',
                border: `1px solid ${i === 0 ? e.color + '25' : 'var(--border)'}`,
              }}>
                <span style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)', minWidth: 50 }}>
                  {formatTime(e.timestamp)}
                </span>
                <EmotionBadge emotion={e.dominant_emotion} color={e.color} emoji={e.emoji} />
                <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                  {(e.confidence * 100).toFixed(0)}% confidence
                </span>
                {e.cluster && (
                  <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>
                    {e.cluster}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

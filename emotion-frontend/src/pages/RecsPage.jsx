import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store/useStore'
import EmotionOrb from '../components/EmotionOrb'

// Mock recommendations (replace with real Spotify/YouTube API calls via Node backend)
function generateRecs(emotion) {
  const seeds = emotion?.mood_cluster?.content_seeds || {}
  const cluster = emotion?.cluster || 'Calm'
  const color   = emotion?.color   || 'var(--accent)'

  const SPOTIFY_MOCK = {
    Energetic:   [
      { title: 'Can\'t Stop the Feeling!', artist: 'Justin Timberlake', duration: '3:56', art: '🎵' },
      { title: 'Happy', artist: 'Pharrell Williams', duration: '3:53', art: '☀️' },
      { title: 'Uptown Funk', artist: 'Bruno Mars', duration: '4:30', art: '🎸' },
      { title: 'Shake It Off', artist: 'Taylor Swift', duration: '3:39', art: '💃' },
    ],
    Calm: [
      { title: 'The Night We Met', artist: 'Lord Huron', duration: '3:28', art: '🌙' },
      { title: 'Coffee', artist: 'beabadoobee', duration: '2:23', art: '☕' },
      { title: 'Skinny Love', artist: 'Bon Iver', duration: '3:58', art: '🍃' },
      { title: 'Motion Picture Soundtrack', artist: 'Radiohead', duration: '7:02', art: '🎞️' },
    ],
    Melancholic: [
      { title: 'Fade Into You', artist: 'Mazzy Star', duration: '5:06', art: '🌧' },
      { title: 'Holocene', artist: 'Bon Iver', duration: '5:37', art: '❄️' },
      { title: 'The Night Will Always Win', artist: 'James', duration: '4:10', art: '🌃' },
      { title: 'Like Real People Do', artist: 'Hozier', duration: '3:07', art: '🌿' },
    ],
    Tense: [
      { title: 'Enter Sandman', artist: 'Metallica', duration: '5:31', art: '⚡' },
      { title: 'Numb', artist: 'Linkin Park', duration: '3:05', art: '🔥' },
      { title: 'Given Up', artist: 'Linkin Park', duration: '3:09', art: '💢' },
      { title: 'Killing in the Name', artist: 'RATM', duration: '5:13', art: '🤘' },
    ],
    Anxious: [
      { title: 'Weightless', artist: 'Marconi Union', duration: '8:08', art: '🌀' },
      { title: 'Clair de Lune', artist: 'Claude Debussy', duration: '4:42', art: '🌕' },
      { title: 'Breathe', artist: 'Pink Floyd', duration: '2:49', art: '🫁' },
      { title: 'Experience', artist: 'Ludovico Einaudi', duration: '5:13', art: '🎹' },
    ],
  }

  const YOUTUBE_MOCK = {
    Energetic:   [
      { title: 'Best Workout Hits 2024', channel: 'WorkoutMix', views: '2.4M', thumb: '⚡' },
      { title: 'Happy Vibes Playlist', channel: 'GoodMood', views: '1.1M', thumb: '😊' },
    ],
    Calm:        [
      { title: 'Lo-Fi Chill Beats to Study', channel: 'ChillHop', views: '45M', thumb: '📚' },
      { title: 'Calm Piano Music', channel: 'RelaxChannel', views: '12M', thumb: '🎹' },
    ],
    Melancholic: [
      { title: 'Sad Indie Songs to Cry To', channel: 'Indieheads', views: '3.2M', thumb: '💙' },
      { title: 'Emotional Healing Playlist', channel: 'Healing Sounds', views: '8.7M', thumb: '🌧' },
    ],
    Tense:       [
      { title: 'Rage & Release — Workout', channel: 'MetalZone', views: '900K', thumb: '💪' },
      { title: 'Stress Relief with Metal', channel: 'HeavyHealers', views: '500K', thumb: '🔥' },
    ],
    Anxious:     [
      { title: '8hr Sleep Music: Anxiety Relief', channel: 'DeepSleepSounds', views: '20M', thumb: '🌙' },
      { title: '4-7-8 Breathing Guided', channel: 'MindfulMoments', views: '4.5M', thumb: '🫁' },
    ],
  }

  return {
    spotify: SPOTIFY_MOCK[cluster] || SPOTIFY_MOCK.Calm,
    youtube: YOUTUBE_MOCK[cluster] || YOUTUBE_MOCK.Calm,
  }
}

export default function RecsPage() {
  const { currentEmotion } = useStore()
  const [recs, setRecs] = useState(null)

  useEffect(() => {
    if (currentEmotion) {
      setRecs(generateRecs(currentEmotion))
    }
  }, [currentEmotion])

  const accentColor = currentEmotion?.color || 'var(--accent)'

  if (!currentEmotion) {
    return (
      <div className="page" style={{ paddingTop: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center', maxWidth: 380 }}>
          <div style={{ fontSize: 60, marginBottom: 20 }}>🎵</div>
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 12 }}>No emotion detected yet</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>
            Head to the Detect page first so we can tailor recommendations to your current mood.
          </p>
          <Link to="/detect" className="btn btn-primary" style={{ fontSize: 14, padding: '13px 28px' }}>
            Detect my mood →
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page" style={{ paddingTop: 80 }}>
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '40px 24px' }}>

        {/* Hero banner */}
        <div className="glass" style={{
          borderRadius: 24, padding: '32px 36px',
          marginBottom: 36,
          background: `linear-gradient(135deg, ${accentColor}12, rgba(12,18,35,0.9))`,
          border: `1px solid ${accentColor}30`,
          display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap',
        }}>
          <EmotionOrb emotion={currentEmotion} size={100} pulse={false} />
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: accentColor, marginBottom: 6 }}>
              Currently feeling
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 4 }}>
              {currentEmotion.emoji} {currentEmotion.dominant_emotion}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
              Mood cluster: <strong style={{ color: accentColor }}>{currentEmotion.cluster}</strong>
              {' · '}{(currentEmotion.confidence * 100).toFixed(0)}% confidence
            </div>
            <div style={{
              marginTop: 12, padding: '10px 16px', borderRadius: 10,
              background: `${accentColor}15`, fontSize: 13,
              color: 'var(--text-primary)', maxWidth: 420,
            }}>
              💡 {currentEmotion.mood_cluster?.wellness_tip || 'Here\'s some music for your mood.'}
            </div>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <Link to="/detect" className="btn btn-ghost" style={{ fontSize: 12 }}>
              Re-detect
            </Link>
          </div>
        </div>

        {/* Spotify section */}
        <section style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 22 }}>🎧</span> Spotify picks
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginLeft: 4 }}>
              · {currentEmotion.mood_cluster?.content_seeds?.spotify_query}
            </span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20 }}>
            Tracks matched to your <strong style={{ color: accentColor }}>{currentEmotion.cluster}</strong> mood cluster
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
            {recs?.spotify.map((track, i) => (
              <div key={i} className="glass glass-hover" style={{
                borderRadius: 14, padding: '18px 20px',
                display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer',
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 10, flexShrink: 0,
                  background: `${accentColor}20`, display: 'flex',
                  alignItems: 'center', justifyContent: 'center', fontSize: 22,
                }}>
                  {track.art}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {track.title}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginBottom: 2 }}>{track.artist}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}>{track.duration}</div>
                </div>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
            * Connect Spotify via Node.js backend to load real tracks
          </p>
        </section>

        {/* YouTube section */}
        <section>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 22 }}>📺</span> YouTube content
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20 }}>
            Videos curated for how you're feeling right now
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {recs?.youtube.map((vid, i) => (
              <div key={i} className="glass glass-hover" style={{
                borderRadius: 14, padding: '18px 24px',
                display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer',
              }}>
                <div style={{
                  width: 56, height: 42, borderRadius: 8, flexShrink: 0,
                  background: `${accentColor}20`, display: 'flex',
                  alignItems: 'center', justifyContent: 'center', fontSize: 24,
                }}>
                  {vid.thumb}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 3 }}>{vid.title}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                    {vid.channel} · {vid.views} views
                  </div>
                </div>
                <div style={{
                  width: 36, height: 36, borderRadius: 99,
                  background: `${accentColor}20`, display: 'flex',
                  alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0,
                }}>▶</div>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
            * Connect YouTube Data API via Node.js backend to load real videos
          </p>
        </section>
      </div>
    </div>
  )
}

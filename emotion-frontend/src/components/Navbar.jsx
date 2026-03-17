import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import toast from 'react-hot-toast'

const NAV_LINKS = [
  { to: '/detect',  label: 'Detect' },
  { to: '/recs',    label: 'Discover' },
  { to: '/history', label: 'History' },
  { to: '/wellness',label: 'Wellness' },
]

export default function Navbar() {
  const { user, logout, currentEmotion } = useStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.success('Signed out')
    navigate('/')
  }

  const accentColor = currentEmotion?.color || 'var(--accent)'

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      padding: '0 32px',
      height: 64,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: 'rgba(5,8,16,0.8)',
      backdropFilter: 'blur(24px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
    }}>
      {/* Logo */}
      <NavLink to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 10,
          background: `linear-gradient(135deg, ${accentColor}, var(--accent-2))`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, transition: 'background 0.5s',
          boxShadow: `0 0 20px ${accentColor}40`,
        }}>〜</div>
        <span style={{
          fontFamily: 'var(--font-display)', fontWeight: 800,
          fontSize: 18, color: 'var(--text-primary)', letterSpacing: '-0.02em'
        }}>
          mood<span style={{ color: accentColor, transition: 'color 0.5s' }}>wave</span>
        </span>
      </NavLink>

      {/* Nav links */}
      {user && (
        <div style={{ display: 'flex', gap: 4 }}>
          {NAV_LINKS.map(({ to, label }) => (
            <NavLink key={to} to={to} style={({ isActive }) => ({
              padding: '6px 16px',
              borderRadius: 99,
              fontSize: 13,
              fontWeight: 600,
              fontFamily: 'var(--font-display)',
              textDecoration: 'none',
              letterSpacing: '0.01em',
              transition: 'all 0.2s',
              color: isActive ? accentColor : 'var(--text-secondary)',
              background: isActive ? `${accentColor}14` : 'transparent',
            })}>
              {label}
            </NavLink>
          ))}
        </div>
      )}

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {currentEmotion && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '5px 12px',
            borderRadius: 99,
            background: `${currentEmotion.color}18`,
            border: `1px solid ${currentEmotion.color}35`,
            fontSize: 12, fontWeight: 700,
            color: currentEmotion.color,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}>
            <span style={{ fontSize: 14 }}>{currentEmotion.emoji}</span>
            {currentEmotion.dominant_emotion}
          </div>
        )}

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 99,
              background: `linear-gradient(135deg, ${accentColor}, var(--accent-2))`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13, fontWeight: 700, color: 'var(--bg)',
              cursor: 'default',
            }}>
              {user.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <button className="btn btn-ghost" onClick={handleLogout}
              style={{ padding: '7px 16px', fontSize: 12 }}>
              Sign out
            </button>
          </div>
        ) : (
          <NavLink to="/auth" className="btn btn-primary" style={{ padding: '8px 20px', fontSize: 13 }}>
            Get started
          </NavLink>
        )}
      </div>
    </nav>
  )
}

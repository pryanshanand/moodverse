import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { login, register } from '../api/emotionApi'
import toast from 'react-hot-toast'

export default function Auth() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { setAuth } = useStore()
  const navigate = useNavigate()

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async () => {
    if (!form.email || !form.password) return toast.error('Fill in all fields')
    setLoading(true)
    try {
      let data
      if (mode === 'login') {
        data = await login(form.email, form.password)
      } else {
        if (!form.name) return toast.error('Name is required')
        data = await register(form.name, form.email, form.password)
      }
      setAuth(data.user, data.token)
      toast.success(`Welcome${mode === 'register' ? ', ' + data.user.name : ' back'}!`)
      navigate('/detect')
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleDemo = () => {
    setAuth({ name: 'Demo User', email: 'demo@moodwave.app', id: 'demo' }, 'demo_token')
    toast.success('Demo mode — enjoy!')
    navigate('/detect')
  }

  return (
    <div className="page" style={{
      minHeight: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      padding: '80px 24px',
    }}>
      <div className="glass" style={{
        width: '100%', maxWidth: 420, borderRadius: 24,
        padding: '40px 36px',
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 16, margin: '0 auto 18px',
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22,
          }}>〜</div>
          <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 8 }}>
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            {mode === 'login'
              ? 'Sign in to your Moodwave account'
              : 'Start your emotion-aware music journey'}
          </p>
        </div>

        {/* Toggle */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr',
          background: 'rgba(255,255,255,0.04)',
          borderRadius: 10, padding: 4, marginBottom: 28,
        }}>
          {['login', 'register'].map((m) => (
            <button key={m} onClick={() => setMode(m)} style={{
              padding: '9px', borderRadius: 8, border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 13,
              transition: 'all 0.2s',
              background: mode === m ? 'rgba(86,207,225,0.15)' : 'transparent',
              color: mode === m ? 'var(--accent)' : 'var(--text-secondary)',
            }}>
              {m === 'login' ? 'Sign in' : 'Sign up'}
            </button>
          ))}
        </div>

        {/* Fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
          {mode === 'register' && (
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                FULL NAME
              </label>
              <input className="input" placeholder="Pryansh Anand" value={form.name} onChange={set('name')} />
            </div>
          )}
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
              EMAIL
            </label>
            <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
              PASSWORD
            </label>
            <input className="input" type="password" placeholder="••••••••" value={form.password}
              onChange={set('password')}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()} />
          </div>
        </div>

        <button className="btn btn-primary" onClick={handleSubmit}
          style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 14, borderRadius: 12, marginBottom: 12 }}
          disabled={loading}>
          {loading ? <span className="spinner" /> : (mode === 'login' ? 'Sign in →' : 'Create account →')}
        </button>

        <button className="btn btn-ghost" onClick={handleDemo}
          style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: 13, borderRadius: 12, color: 'var(--text-secondary)' }}>
          Continue as guest (demo)
        </button>
      </div>
    </div>
  )
}

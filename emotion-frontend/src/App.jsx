import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Landing     from './pages/Landing'
import Auth        from './pages/Auth'
import DetectPage  from './pages/DetectPage'
import RecsPage    from './pages/RecsPage'
import HistoryPage from './pages/HistoryPage'
import WellnessPage from './pages/WellnessPage'

export default function App() {
  return (
    <>
      {/* Ambient background orbs */}
      <div className="ambient-orbs" aria-hidden="true">
        <div className="ambient-orb" />
        <div className="ambient-orb" />
        <div className="ambient-orb" />
      </div>

      <Navbar />

      <Routes>
        <Route path="/"         element={<Landing />} />
        <Route path="/auth"     element={<Auth />} />
        <Route path="/detect"   element={<DetectPage />} />
        <Route path="/recs"     element={<RecsPage />} />
        <Route path="/history"  element={<HistoryPage />} />
        <Route path="/wellness" element={<WellnessPage />} />
        <Route path="*"         element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

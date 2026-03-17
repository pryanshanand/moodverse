import React, { useEffect, useRef } from 'react'

const CLUSTER_PALETTES = {
  Energetic:   ['#ffd60a', '#ff9100', '#ffe066'],
  Calm:        ['#56cfe1', '#48bfe3', '#64dfdf'],
  Melancholic: ['#6a8caf', '#5e7ca0', '#7da5cc'],
  Tense:       ['#ff4d6d', '#ff6b6b', '#c9184a'],
  Anxious:     ['#9b5de5', '#b06ef3', '#7b2d8b'],
  default:     ['#56cfe1', '#9b5de5', '#ffd60a'],
}

export default function EmotionOrb({ emotion, size = 220, pulse = true, className = '' }) {
  const canvasRef = useRef(null)
  const animRef   = useRef(null)
  const timeRef   = useRef(0)

  const cluster = emotion?.cluster || 'default'
  const colors  = CLUSTER_PALETTES[cluster] || CLUSTER_PALETTES.default
  const conf    = emotion?.confidence || 0.5

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const S = size * window.devicePixelRatio
    canvas.width  = S
    canvas.height = S

    const cx = S / 2
    const cy = S / 2
    const r  = (S / 2) * 0.72

    function hexToRgb(hex) {
      const r = parseInt(hex.slice(1,3),16)
      const g = parseInt(hex.slice(3,5),16)
      const b = parseInt(hex.slice(5,7),16)
      return [r,g,b]
    }

    function drawFrame(t) {
      ctx.clearRect(0, 0, S, S)

      // Outer glow ring
      const glowR = r + 18 + Math.sin(t * 0.8) * 8
      const grd = ctx.createRadialGradient(cx,cy, r*0.4, cx,cy, glowR * 1.5)
      grd.addColorStop(0,   colors[0] + '30')
      grd.addColorStop(0.6, colors[1] + '18')
      grd.addColorStop(1,   'transparent')
      ctx.beginPath()
      ctx.arc(cx, cy, glowR * 1.5, 0, Math.PI * 2)
      ctx.fillStyle = grd
      ctx.fill()

      // Organic blob (warped circle using bezier)
      ctx.beginPath()
      const pts = 8
      for (let i = 0; i <= pts; i++) {
        const angle = (i / pts) * Math.PI * 2 - Math.PI / 2
        const warp  = 1 + 0.12 * Math.sin(t * 1.3 + i * 1.1)
                        + 0.06 * Math.sin(t * 2.1 + i * 2.3)
        const cr = r * warp
        const x  = cx + cr * Math.cos(angle)
        const y  = cy + cr * Math.sin(angle)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()

      // Fill gradient
      const [r1,g1,b1] = hexToRgb(colors[0])
      const [r2,g2,b2] = hexToRgb(colors[1])
      const fill = ctx.createRadialGradient(cx - r*0.2, cy - r*0.2, 0, cx, cy, r * 1.1)
      fill.addColorStop(0,   `rgba(${r1},${g1},${b1},0.95)`)
      fill.addColorStop(0.6, `rgba(${r2},${g2},${b2},0.80)`)
      fill.addColorStop(1,   `rgba(${r2},${g2},${b2},0.40)`)
      ctx.fillStyle = fill
      ctx.fill()

      // Specular highlight
      const spec = ctx.createRadialGradient(cx - r*0.3, cy - r*0.35, 0, cx,cy, r*0.9)
      spec.addColorStop(0,   'rgba(255,255,255,0.35)')
      spec.addColorStop(0.4, 'rgba(255,255,255,0.05)')
      spec.addColorStop(1,   'transparent')
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI*2)
      ctx.fillStyle = spec
      ctx.fill()

      // Confidence ring
      const ringR = r + 22
      ctx.beginPath()
      ctx.arc(cx, cy, ringR, -Math.PI/2, -Math.PI/2 + conf * Math.PI * 2)
      ctx.strokeStyle = colors[2] || colors[0]
      ctx.lineWidth = 2.5 * window.devicePixelRatio
      ctx.lineCap = 'round'
      ctx.stroke()

      // Particle sparks
      if (pulse) {
        const nParticles = 5
        for (let i = 0; i < nParticles; i++) {
          const a = t * 0.4 + (i / nParticles) * Math.PI * 2
          const d = r + 30 + Math.sin(t * 2 + i) * 12
          const px = cx + d * Math.cos(a)
          const py = cy + d * Math.sin(a)
          const alpha = 0.4 + 0.4 * Math.sin(t * 2 + i * 1.5)
          ctx.beginPath()
          ctx.arc(px, py, 2 * window.devicePixelRatio, 0, Math.PI * 2)
          ctx.fillStyle = `${colors[0]}${Math.round(alpha * 255).toString(16).padStart(2,'0')}`
          ctx.fill()
        }
      }
    }

    function animate(ts) {
      timeRef.current = ts * 0.001
      drawFrame(timeRef.current)
      animRef.current = requestAnimationFrame(animate)
    }
    animRef.current = requestAnimationFrame(animate)

    return () => cancelAnimationFrame(animRef.current)
  }, [colors, conf, pulse, size])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        width: size, height: size,
        borderRadius: '50%',
        display: 'block',
        filter: `drop-shadow(0 0 ${40 + conf * 30}px ${colors[0]}60)`,
        transition: 'filter 0.6s ease',
      }}
    />
  )
}

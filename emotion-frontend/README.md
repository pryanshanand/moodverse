# 🎵 Moodwave — React Frontend

Emotion-aware music & content recommender UI.  
Part of **NUES-670** (Semester 2 Project).

---

## Stack

- **React 18** + **Vite** — fast dev server + build
- **React Router v6** — client-side routing
- **Zustand** — lightweight global state (no Redux boilerplate)
- **Recharts** — emotion history charts
- **Framer Motion** — animations
- **react-webcam** — webcam access for face detection
- **react-hot-toast** — notifications

---

## Pages

| Route       | Page            | Description                                    |
|-------------|-----------------|------------------------------------------------|
| `/`         | Landing         | Hero, feature overview, mood clusters          |
| `/auth`     | Auth            | Sign in / Sign up / Demo mode                  |
| `/detect`   | Detect          | Face 📷 · Text ✍️ · Voice 🎙 emotion detection |
| `/recs`     | Recommendations | Spotify + YouTube picks for current mood       |
| `/history`  | History         | Emotion timeline + charts                      |
| `/wellness` | Wellness        | 4-7-8 breathing, quotes, mental health tips    |

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev          # runs on localhost:3000

# 3. Build for production
npm run build
npm run preview
```

---

## Connecting to Backend Services

The Vite dev server proxies requests automatically:

| Frontend call   | Proxies to              |
|-----------------|-------------------------|
| `/api/ml/*`     | Flask ML service :8000  |
| `/api/*`        | Node.js backend  :5000  |

So `axios.post('/api/ml/detect/face', ...)` hits `http://localhost:8000/api/detect/face`.

Make sure **both** backend services are running before testing the full stack:

```bash
# Terminal 1 — Flask ML service
cd ../emotion-ml-service && python app.py

# Terminal 2 — Node.js backend (when built)
cd ../emotion-backend && npm run dev

# Terminal 3 — React frontend
cd emotion-frontend && npm run dev
```

---

## Design System

| Token              | Value                                 |
|--------------------|---------------------------------------|
| `--bg`             | `#050810` (deep space)                |
| `--accent`         | `#56cfe1` (bioluminescent cyan)       |
| `--accent-2`       | `#9b5de5` (aurora purple)             |
| `--accent-3`       | `#ffd60a` (electric yellow)           |
| `--font-display`   | Syne (800 weight headings)            |
| `--font-serif`     | Instrument Serif (italic accents)     |
| `--font-mono`      | Space Mono (data/code values)         |

Emotion cluster colors live in `src/store/useStore.js`.

---

## Deployment

```bash
# Vercel (recommended)
npm i -g vercel
vercel

# Or static build → upload dist/ to any CDN
npm run build
```

Set environment variable `VITE_API_URL` if backend is not on the same domain.

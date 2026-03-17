# ⚙️ Moodwave — Node.js + Express Backend

REST API server for authentication, emotion history, content recommendations, and ML service proxying.  
Part of **NUES-670** (Semester 2 Project).

---

## Architecture

```
emotion-backend/
├── server.js                     ← Express app + middleware setup
├── config/
│   └── db.js                     ← MongoDB connection
├── models/
│   ├── User.js                   ← User schema (bcrypt hashed passwords)
│   ├── Emotion.js                ← Emotion detection records
│   └── Recommendation.js        ← Spotify + YouTube recommendations
├── middleware/
│   ├── auth.js                   ← JWT protect + signToken
│   └── validate.js               ← express-validator helper
├── routes/
│   ├── auth.js                   ← /api/auth/* (register, login, me)
│   ├── emotions.js               ← /api/emotions/* (save, history, analytics)
│   ├── recommendations.js        ← /api/recommendations/* (generate, save, interact)
│   ├── users.js                  ← /api/users/* (stats, delete)
│   └── ml.js                     ← /api/ml/* (proxy to Flask)
├── services/
│   ├── spotifyService.js         ← Spotify Web API (client credentials)
│   ├── youtubeService.js         ← YouTube Data API v3
│   └── mockContent.js            ← Fallback mock tracks/videos
└── scripts/
    └── seed.js                   ← Demo data seeder
```

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, Spotify + YouTube keys

# 3. Start MongoDB
mongod   # or use MongoDB Atlas (set MONGODB_URI in .env)

# 4. (Optional) Seed demo data
npm run seed

# 5. Start server
npm run dev     # development (nodemon, auto-restart)
npm start       # production
```

---

## API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login`    | Login → returns JWT |
| GET  | `/api/auth/me`       | Get current user (requires token) |
| PUT  | `/api/auth/me`       | Update profile/preferences |
| POST | `/api/auth/change-password` | Change password |

### Emotions
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/emotions`            | Save detected emotion |
| GET  | `/api/emotions`            | Get emotion history (paginated) |
| GET  | `/api/emotions/analytics`  | Aggregated stats for dashboard |
| DELETE | `/api/emotions/:id`      | Delete emotion record |

### Recommendations
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/recommendations`              | Generate recs for mood cluster |
| GET  | `/api/recommendations`              | List past recommendations |
| PATCH | `/api/recommendations/:id/interact` | Save/like/skip a track or video |

### ML Proxy (to Flask)
| Method | Route | Description |
|--------|-------|-------------|
| GET  | `/api/ml/health`           | Flask health check |
| POST | `/api/ml/detect/face`      | Facial emotion detection |
| POST | `/api/ml/detect/text`      | Text sentiment detection |
| POST | `/api/ml/detect/voice`     | Voice emotion detection |
| POST | `/api/ml/detect/combined`  | Multi-modal fusion |

---

## Getting Spotify & YouTube API Keys

### Spotify
1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
2. Create an app → copy **Client ID** and **Client Secret**
3. Paste into `.env` as `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET`

### YouTube
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. New project → Enable **YouTube Data API v3**
3. Create API Key → paste into `.env` as `YOUTUBE_API_KEY`

Both APIs have generous free tiers. No API keys = mock data is served automatically.

---

## Full Stack Startup

```bash
# Terminal 1 — MongoDB
mongod

# Terminal 2 — Flask ML service
cd ../emotion-ml-service
python app.py              # :8000

# Terminal 3 — Node.js backend
cd ../emotion-backend
npm run dev                # :5000

# Terminal 4 — React frontend
cd ../emotion-frontend
npm run dev                # :3000
```

Visit `http://localhost:3000` 🎉

---

## Deployment

**Backend → Render or Railway:**
```bash
# Set env vars in Render dashboard (same as .env)
# Start command: npm start
```

**Database → MongoDB Atlas:**
Set `MONGODB_URI=mongodb+srv://...` in your deployment env vars.

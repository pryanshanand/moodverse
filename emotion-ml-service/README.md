# 🧠 Emotion ML Microservice

Flask-based REST API for multi-modal emotion detection.  
Part of the **Emotion-Based Personalized Music & Content Recommender** project (NUES-670).

---

## Architecture

```
emotion-ml-service/
├── app.py                    ← Flask app, all routes
├── services/
│   ├── face_emotion.py       ← CNN facial emotion (FER library / Mini-XCEPTION)
│   ├── text_emotion.py       ← NLP emotion (DistilRoBERTa / VADER fallback)
│   └── voice_emotion.py      ← Audio emotion (librosa features + Random Forest)
├── utils/
│   └── mood_mapper.py        ← Emotion → K-Means cluster mapping
├── models/
│   └── voice_clf.pkl         ← Auto-generated voice classifier (or replace w/ trained)
├── scripts/
│   └── train_voice_model.py  ← Train on RAVDESS dataset
├── requirements.txt
├── .env.example
└── test_api.py               ← Integration tests
```

---

## Emotion Labels

| Label    | Cluster ID | Cluster Name |
|----------|-----------|--------------|
| happy    | 0         | Energetic    |
| surprise | 0         | Energetic    |
| neutral  | 1         | Calm         |
| sad      | 2         | Melancholic  |
| angry    | 3         | Tense        |
| disgust  | 3         | Tense        |
| fear     | 4         | Anxious      |

---

## Setup

```bash
# 1. Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Copy env file
cp .env.example .env

# 4. Run development server
python app.py

# 5. Run production server
gunicorn app:app --bind 0.0.0.0:8000 --workers 2
```

---

## API Endpoints

### `GET /api/health`
Health check.

**Response:**
```json
{ "status": "ok", "service": "emotion-ml-service", "version": "1.0.0" }
```

---

### `POST /api/detect/face`
Detect emotion from a facial image.

**Request:**
```json
{ "image": "<base64-encoded-JPEG>" }
```

**Response:**
```json
{
  "dominant_emotion": "happy",
  "confidence": 0.91,
  "scores": { "happy": 0.91, "neutral": 0.05, "sad": 0.01, ... },
  "face_detected": true,
  "faces_count": 1,
  "mood_cluster": {
    "cluster_id": 0,
    "cluster_name": "Energetic",
    "valence": "positive",
    "arousal": "high",
    "wellness_tip": "Great energy! Keep riding this wave 🎉",
    "content_seeds": {
      "spotify_genres": ["pop", "dance", "happy", "upbeat"],
      "spotify_query": "upbeat happy energetic",
      "youtube_queries": ["happy music playlist", "feel good hits"]
    }
  }
}
```

---

### `POST /api/detect/text`
Detect emotion from text input.

**Request:**
```json
{ "text": "I feel absolutely amazing today!" }
```

**Response:**
```json
{
  "dominant_emotion": "happy",
  "confidence": 0.87,
  "scores": { "happy": 0.87, "neutral": 0.06, ... },
  "method": "transformers",
  "mood_cluster": { ... }
}
```

---

### `POST /api/detect/voice`
Detect emotion from audio file (multipart form).

**Request:** `multipart/form-data` with field `audio` (WAV/MP3/OGG)

**Response:**
```json
{
  "dominant_emotion": "neutral",
  "confidence": 0.74,
  "scores": { ... },
  "method": "random_forest",
  "mood_cluster": { ... }
}
```

---

### `POST /api/detect/combined`
Weighted fusion of face + text modalities.

**Request:**
```json
{
  "face": "<base64-JPEG>",
  "text": "I'm feeling good",
  "weights": { "face": 0.6, "text": 0.4 }
}
```

---

## Connecting to Node.js Backend

```javascript
// In your Express.js service
const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

async function detectFaceEmotion(base64Image) {
  const response = await axios.post(`${ML_SERVICE_URL}/api/detect/face`, {
    image: base64Image
  });
  return response.data;
}

async function detectTextEmotion(text) {
  const response = await axios.post(`${ML_SERVICE_URL}/api/detect/text`, { text });
  return response.data;
}
```

---

## Training on Real Data (Recommended)

### Voice model on RAVDESS
```bash
# Download RAVDESS from https://zenodo.org/record/1188976
python scripts/train_voice_model.py --dataset /path/to/RAVDESS --model rf
```

### Face model  
The FER library uses Mini-XCEPTION pre-trained on FER2013 (~35,000 images, 7 classes).  
This is production-quality — no additional training needed.

### Text model  
`j-hartmann/emotion-english-distilroberta-base` is pre-trained on 6 datasets.  
Fine-tune on domain-specific data with HuggingFace Trainer if needed.

---

## Deployment (Render / Railway)

```yaml
# render.yaml
services:
  - type: web
    name: emotion-ml-service
    runtime: python
    buildCommand: pip install -r requirements.txt
    startCommand: gunicorn app:app --bind 0.0.0.0:$PORT --workers 2
    envVars:
      - key: FLASK_ENV
        value: production
```

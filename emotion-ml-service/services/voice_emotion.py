"""
Voice Emotion Detection Service
Extracts acoustic features (MFCCs, pitch, energy, ZCR, spectral centroid)
using librosa and classifies emotion with a lightweight Random Forest trained
on those features. Falls back to a rule-based heuristic if sklearn is absent.

Why Random Forest over CNN for audio here?
- The CNN from Semester 1 is image-based (faces); audio needs different architecture
- RF on handcrafted features is lightweight, interpretable, and fast at inference
- Swap in a deep model (e.g. wav2vec2) later by replacing _classify_features()
"""

import io
import logging
import tempfile
import os
import numpy as np
from typing import Tuple

logger = logging.getLogger(__name__)

_clf = None   # Cached trained classifier


# ─────────────────────────────────────────────────────────────────────────────
# Feature Extraction
# ─────────────────────────────────────────────────────────────────────────────

def _extract_features(audio_bytes: bytes, filename: str = "audio.wav") -> np.ndarray:
    """Extract a 193-dim feature vector from raw audio bytes."""
    import librosa

    # Write to temp file (librosa needs a path or file-like)
    suffix = os.path.splitext(filename)[-1] or ".wav"
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        tmp.write(audio_bytes)
        tmp_path = tmp.name

    try:
        y, sr = librosa.load(tmp_path, sr=22050, duration=10.0)

        # MFCCs (40 coefficients × mean+std = 80 features)
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=40)
        mfcc_mean = np.mean(mfcc, axis=1)
        mfcc_std  = np.std(mfcc, axis=1)

        # Chroma (12 × mean+std = 24)
        chroma = librosa.feature.chroma_stft(y=y, sr=sr)
        chroma_mean = np.mean(chroma, axis=1)
        chroma_std  = np.std(chroma, axis=1)

        # Mel spectrogram (128 → mean only = 128, but take first 20 to keep dim small)
        mel = librosa.feature.melspectrogram(y=y, sr=sr, n_mels=20)
        mel_mean = np.mean(mel, axis=1)

        # Scalar features
        zcr    = float(np.mean(librosa.feature.zero_crossing_rate(y)))
        energy = float(np.mean(librosa.feature.rms(y=y)))
        spec_c = float(np.mean(librosa.feature.spectral_centroid(y=y, sr=sr)))
        spec_r = float(np.mean(librosa.feature.spectral_rolloff(y=y, sr=sr)))

        # Try to estimate F0 (pitch)
        try:
            f0, _, _ = librosa.pyin(y, fmin=50, fmax=500)
            pitch_mean = float(np.nanmean(f0)) if np.any(~np.isnan(f0)) else 0.0
            pitch_std  = float(np.nanstd(f0))  if np.any(~np.isnan(f0)) else 0.0
        except Exception:
            pitch_mean, pitch_std = 0.0, 0.0

        features = np.concatenate([
            mfcc_mean, mfcc_std,        # 80
            chroma_mean, chroma_std,    # 24
            mel_mean,                   # 20
            [zcr, energy, spec_c, spec_r, pitch_mean, pitch_std]  # 6
        ])  # total = 130

        return features

    finally:
        os.unlink(tmp_path)


# ─────────────────────────────────────────────────────────────────────────────
# Classifier  (trained on synthetic data — replace with real RAVDESS training)
# ─────────────────────────────────────────────────────────────────────────────

EMOTION_LABELS = ["angry", "disgust", "fear", "happy", "neutral", "sad", "surprise"]


def _get_classifier():
    """
    Returns a trained sklearn RandomForestClassifier.
    
    In production: train this on RAVDESS / CREMA-D / TESS datasets and 
    pickle the model. Here we build a demo classifier trained on 
    synthetic feature distributions so the pipeline works end-to-end.
    """
    global _clf
    if _clf is not None:
        return _clf

    # ── Try to load a saved model first ──────────────────────────────
    model_path = os.path.join(os.path.dirname(__file__), "../models/voice_clf.pkl")
    if os.path.exists(model_path):
        import pickle
        with open(model_path, "rb") as f:
            _clf = pickle.load(f)
        logger.info("Loaded saved voice classifier")
        return _clf

    # ── Train a synthetic demo model ─────────────────────────────────
    try:
        from sklearn.ensemble import RandomForestClassifier
        from sklearn.preprocessing import StandardScaler
        from sklearn.pipeline import Pipeline

        rng = np.random.default_rng(42)
        n_per_class = 200
        n_features   = 130

        # Create separable synthetic clusters (mean shifted per emotion)
        means = {
            "angry":    np.ones(n_features) * 0.8,
            "disgust":  np.ones(n_features) * 0.3,
            "fear":     np.ones(n_features) * -0.5,
            "happy":    np.ones(n_features) * 1.2,
            "neutral":  np.zeros(n_features),
            "sad":      np.ones(n_features) * -1.0,
            "surprise": np.ones(n_features) * 0.6,
        }
        X_list, y_list = [], []
        for i, label in enumerate(EMOTION_LABELS):
            samples = rng.normal(means[label], 1.5, (n_per_class, n_features))
            X_list.append(samples)
            y_list.extend([i] * n_per_class)

        X = np.vstack(X_list)
        y = np.array(y_list)

        _clf = Pipeline([
            ("scaler", StandardScaler()),
            ("rf", RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1))
        ])
        _clf.fit(X, y)
        logger.info("Trained synthetic voice classifier")

        # Save for next time
        os.makedirs(os.path.dirname(model_path), exist_ok=True)
        import pickle
        with open(model_path, "wb") as f:
            pickle.dump(_clf, f)

        return _clf

    except ImportError:
        logger.warning("sklearn not available; using rule-based voice emotion")
        return None


# ─────────────────────────────────────────────────────────────────────────────
# Public API
# ─────────────────────────────────────────────────────────────────────────────

def detect_voice_emotion(audio_bytes: bytes, filename: str = "audio.wav") -> dict:
    """
    Returns:
        {
          "dominant_emotion": "happy",
          "confidence": 0.74,
          "scores": { ... },
          "method": "random_forest"
        }
    """
    try:
        features = _extract_features(audio_bytes, filename)
    except Exception as e:
        logger.error(f"Feature extraction failed: {e}")
        return _rule_based_fallback(audio_bytes)

    clf = _get_classifier()
    if clf is not None:
        try:
            proba = clf.predict_proba([features])[0]
            scores = {EMOTION_LABELS[i]: round(float(p), 4) for i, p in enumerate(proba)}
            dominant = max(scores, key=scores.get)
            return {
                "dominant_emotion": dominant,
                "confidence": scores[dominant],
                "scores": scores,
                "method": "random_forest"
            }
        except Exception as e:
            logger.error(f"Classifier inference failed: {e}")

    return _rule_based_fallback_from_features(features)


def _rule_based_fallback_from_features(features: np.ndarray) -> dict:
    """Heuristic using energy and ZCR (indices 80+24+20 = 124, 125)."""
    energy = float(features[125]) if len(features) > 125 else 0.5
    zcr    = float(features[124]) if len(features) > 124 else 0.1

    if energy > 0.1 and zcr > 0.15:
        dominant, conf = "angry", 0.60
    elif energy > 0.05:
        dominant, conf = "happy", 0.58
    elif energy < 0.02:
        dominant, conf = "sad", 0.62
    else:
        dominant, conf = "neutral", 0.65

    scores = {e: 0.04 for e in EMOTION_LABELS}
    scores[dominant] = conf
    total = sum(scores.values())
    scores = {k: round(v / total, 4) for k, v in scores.items()}
    return {"dominant_emotion": dominant, "confidence": conf, "scores": scores, "method": "heuristic"}


def _rule_based_fallback(audio_bytes: bytes) -> dict:
    return {
        "dominant_emotion": "neutral",
        "confidence": 0.60,
        "scores": {"angry": 0.05, "disgust": 0.03, "fear": 0.05,
                   "happy": 0.10, "neutral": 0.60, "sad": 0.12, "surprise": 0.05},
        "method": "fallback_no_audio"
    }

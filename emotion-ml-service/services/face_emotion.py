"""
Face Emotion Detection Service
Uses the FER (Facial Expression Recognition) library which wraps a pre-trained
Mini-XCEPTION CNN model trained on FER2013 dataset.
Detects 7 emotions: angry, disgust, fear, happy, sad, surprise, neutral
"""

import cv2
import numpy as np
import logging
from typing import Optional

logger = logging.getLogger(__name__)

# Lazy-load FER to avoid slow startup if not used
_detector = None

def _get_detector():
    global _detector
    if _detector is None:
        try:
            from fer import FER
            _detector = FER(mtcnn=True)   # MTCNN = more accurate face detection
            logger.info("FER detector initialized with MTCNN")
        except ImportError:
            logger.warning("FER not installed; falling back to mock detector")
            _detector = "mock"
    return _detector


def detect_face_emotion(frame: np.ndarray) -> dict:
    """
    Detect dominant emotion from a BGR image (numpy array).

    Returns:
        {
          "dominant_emotion": "happy",
          "confidence": 0.92,
          "scores": { "happy": 0.92, "neutral": 0.05, ... },
          "face_detected": True
        }
    """
    detector = _get_detector()

    # ── Real FER detection ─────────────────────────────────────────────
    if detector != "mock":
        try:
            # FER expects BGR; convert to RGB internally
            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            detections = detector.detect_emotions(rgb)

            if not detections:
                return _no_face_response()

            # Use the face with highest bounding-box area
            best = max(detections, key=lambda d: d["box"][2] * d["box"][3])
            emotions = best["emotions"]  # e.g. {"angry":0.02, "happy":0.91, ...}
            dominant = max(emotions, key=emotions.get)

            return {
                "dominant_emotion": dominant,
                "confidence": round(emotions[dominant], 4),
                "scores": {k: round(v, 4) for k, v in emotions.items()},
                "face_detected": True,
                "faces_count": len(detections)
            }
        except Exception as e:
            logger.error(f"FER detection failed: {e}; using fallback")

    # ── Mock / fallback detection ──────────────────────────────────────
    return _mock_face_emotion(frame)


def _mock_face_emotion(frame: np.ndarray) -> dict:
    """
    Rule-based mock using brightness + edge density as very rough proxies.
    For development/testing only.
    """
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    brightness = float(np.mean(gray))
    edges = cv2.Canny(gray, 50, 150)
    edge_density = float(np.sum(edges > 0)) / edges.size

    # Simple heuristic → emotion
    if brightness > 160 and edge_density < 0.08:
        dominant, conf = "happy", 0.78
    elif brightness < 80:
        dominant, conf = "sad", 0.65
    elif edge_density > 0.20:
        dominant, conf = "angry", 0.61
    elif brightness > 130:
        dominant, conf = "neutral", 0.70
    else:
        dominant, conf = "surprise", 0.55

    emotions = {"angry": 0.05, "disgust": 0.02, "fear": 0.03,
                "happy": 0.05, "sad": 0.05, "surprise": 0.05, "neutral": 0.05}
    emotions[dominant] = conf
    # Normalise
    total = sum(emotions.values())
    emotions = {k: round(v / total, 4) for k, v in emotions.items()}

    return {
        "dominant_emotion": dominant,
        "confidence": round(conf, 4),
        "scores": emotions,
        "face_detected": True,
        "faces_count": 1,
        "note": "mock_result"
    }


def _no_face_response() -> dict:
    return {
        "dominant_emotion": "neutral",
        "confidence": 0.5,
        "scores": {"angry": 0.05, "disgust": 0.01, "fear": 0.03,
                   "happy": 0.10, "sad": 0.08, "surprise": 0.05, "neutral": 0.68},
        "face_detected": False,
        "faces_count": 0
    }

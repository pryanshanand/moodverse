"""
Text Emotion Detection Service
Primary:  HuggingFace transformers — j-hartmann/emotion-english-distilroberta-base
          (6 Ekman emotions + neutral, trained on ~8 datasets)
Fallback: VADER sentiment → mapped to emotion labels
"""

import logging
from typing import Optional

logger = logging.getLogger(__name__)

_hf_pipeline = None
_vader = None

EMOTIONS = ["anger", "disgust", "fear", "joy", "neutral", "sadness", "surprise"]

# Map HuggingFace labels → our standard labels
HF_LABEL_MAP = {
    "anger":    "angry",
    "disgust":  "disgust",
    "fear":     "fear",
    "joy":      "happy",
    "neutral":  "neutral",
    "sadness":  "sad",
    "surprise": "surprise",
}


def _get_hf_pipeline():
    global _hf_pipeline
    if _hf_pipeline is None:
        try:
            from transformers import pipeline
            _hf_pipeline = pipeline(
                "text-classification",
                model="j-hartmann/emotion-english-distilroberta-base",
                top_k=None,          # return all scores
                truncation=True,
                max_length=512
            )
            logger.info("HuggingFace emotion pipeline loaded")
        except Exception as e:
            logger.warning(f"HuggingFace pipeline not available: {e}")
            _hf_pipeline = "unavailable"
    return _hf_pipeline


def _get_vader():
    global _vader
    if _vader is None:
        try:
            from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
            _vader = SentimentIntensityAnalyzer()
            logger.info("VADER loaded as text emotion fallback")
        except ImportError:
            _vader = "unavailable"
    return _vader


def detect_text_emotion(text: str) -> dict:
    """
    Returns:
        {
          "dominant_emotion": "happy",
          "confidence": 0.87,
          "scores": { "happy": 0.87, "neutral": 0.06, ... },
          "method": "transformers"
        }
    """
    # ── HuggingFace transformers ───────────────────────────────────────
    pipe = _get_hf_pipeline()
    if pipe and pipe != "unavailable":
        try:
            raw = pipe(text)[0]   # list of {"label": ..., "score": ...}
            scores = {HF_LABEL_MAP.get(r["label"], r["label"]): round(r["score"], 4)
                      for r in raw}
            dominant = max(scores, key=scores.get)
            return {
                "dominant_emotion": dominant,
                "confidence": scores[dominant],
                "scores": scores,
                "method": "transformers"
            }
        except Exception as e:
            logger.error(f"HF pipeline inference error: {e}")

    # ── VADER fallback ─────────────────────────────────────────────────
    vader = _get_vader()
    if vader and vader != "unavailable":
        return _vader_emotion(text, vader)

    # ── Keyword fallback ──────────────────────────────────────────────
    return _keyword_emotion(text)


def _vader_emotion(text: str, analyzer) -> dict:
    scores = analyzer.polarity_scores(text)
    compound = scores["compound"]

    if compound >= 0.5:
        dominant, conf = "happy", min(0.95, 0.65 + compound * 0.3)
    elif compound >= 0.1:
        dominant, conf = "neutral", 0.60
    elif compound >= -0.1:
        dominant, conf = "neutral", 0.70
    elif compound >= -0.5:
        dominant, conf = "sad", 0.65
    else:
        dominant, conf = "angry", min(0.95, 0.65 + abs(compound) * 0.3)

    emotion_scores = {
        "happy": 0.05, "sad": 0.05, "angry": 0.05,
        "fear": 0.03, "disgust": 0.03, "surprise": 0.04, "neutral": 0.05
    }
    emotion_scores[dominant] = conf
    total = sum(emotion_scores.values())
    emotion_scores = {k: round(v / total, 4) for k, v in emotion_scores.items()}

    return {
        "dominant_emotion": dominant,
        "confidence": round(conf, 4),
        "scores": emotion_scores,
        "method": "vader",
        "vader_compound": round(compound, 4)
    }


def _keyword_emotion(text: str) -> dict:
    text_lower = text.lower()
    keywords = {
        "happy":   ["happy", "joy", "great", "awesome", "love", "excited", "wonderful"],
        "sad":     ["sad", "unhappy", "depressed", "lonely", "cry", "miss", "hurt"],
        "angry":   ["angry", "furious", "hate", "frustrated", "annoyed", "rage"],
        "fear":    ["scared", "afraid", "anxious", "nervous", "terrified", "worry"],
        "surprise":["surprised", "shocked", "wow", "unexpected", "amazed"],
        "disgust": ["disgusting", "gross", "horrible", "awful", "terrible"],
    }
    hit_counts = {emotion: sum(1 for kw in words if kw in text_lower)
                  for emotion, words in keywords.items()}

    if max(hit_counts.values()) == 0:
        dominant, conf = "neutral", 0.65
    else:
        dominant = max(hit_counts, key=hit_counts.get)
        conf = min(0.9, 0.55 + hit_counts[dominant] * 0.1)

    scores = {e: 0.04 for e in ["happy", "sad", "angry", "fear", "surprise", "disgust", "neutral"]}
    scores[dominant] = conf
    total = sum(scores.values())
    scores = {k: round(v / total, 4) for k, v in scores.items()}

    return {
        "dominant_emotion": dominant,
        "confidence": round(conf, 4),
        "scores": scores,
        "method": "keyword"
    }

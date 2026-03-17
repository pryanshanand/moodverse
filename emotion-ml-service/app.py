from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import numpy as np
import cv2
import io
import os
import logging

from services.face_emotion import detect_face_emotion
from services.text_emotion import detect_text_emotion
from services.voice_emotion import detect_voice_emotion
from utils.mood_mapper import map_emotion_to_mood

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000", "http://localhost:5000"])

# ─────────────────────────────────────────────
# Health Check
# ─────────────────────────────────────────────
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "emotion-ml-service", "version": "1.0.0"})


# ─────────────────────────────────────────────
# Facial Emotion Detection
# POST /api/detect/face
# Body: { "image": "<base64-encoded-jpeg>" }
# ─────────────────────────────────────────────
@app.route("/api/detect/face", methods=["POST"])
def face_emotion():
    try:
        data = request.get_json()
        if not data or "image" not in data:
            return jsonify({"error": "Missing 'image' field (base64 string)"}), 400

        # Decode base64 → numpy image
        img_bytes = base64.b64decode(data["image"])
        np_arr = np.frombuffer(img_bytes, np.uint8)
        frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

        if frame is None:
            return jsonify({"error": "Could not decode image"}), 400

        result = detect_face_emotion(frame)
        result["mood_cluster"] = map_emotion_to_mood(result["dominant_emotion"])
        return jsonify(result)

    except Exception as e:
        logger.error(f"Face detection error: {e}")
        return jsonify({"error": str(e)}), 500


# ─────────────────────────────────────────────
# Text Sentiment / Emotion Detection
# POST /api/detect/text
# Body: { "text": "I feel really happy today" }
# ─────────────────────────────────────────────
@app.route("/api/detect/text", methods=["POST"])
def text_emotion():
    try:
        data = request.get_json()
        if not data or "text" not in data:
            return jsonify({"error": "Missing 'text' field"}), 400

        text = data["text"].strip()
        if not text:
            return jsonify({"error": "Text cannot be empty"}), 400

        result = detect_text_emotion(text)
        result["mood_cluster"] = map_emotion_to_mood(result["dominant_emotion"])
        return jsonify(result)

    except Exception as e:
        logger.error(f"Text emotion error: {e}")
        return jsonify({"error": str(e)}), 500


# ─────────────────────────────────────────────
# Voice / Audio Emotion Detection
# POST /api/detect/voice
# Multipart: file field "audio" (wav/mp3/ogg)
# ─────────────────────────────────────────────
@app.route("/api/detect/voice", methods=["POST"])
def voice_emotion():
    try:
        if "audio" not in request.files:
            return jsonify({"error": "Missing 'audio' file in form-data"}), 400

        audio_file = request.files["audio"]
        audio_bytes = audio_file.read()

        result = detect_voice_emotion(audio_bytes, filename=audio_file.filename)
        result["mood_cluster"] = map_emotion_to_mood(result["dominant_emotion"])
        return jsonify(result)

    except Exception as e:
        logger.error(f"Voice emotion error: {e}")
        return jsonify({"error": str(e)}), 500


# ─────────────────────────────────────────────
# Combined Multi-Modal Detection
# POST /api/detect/combined
# Body: { "face": "<base64>", "text": "...", "weights": { "face": 0.5, "text": 0.5 } }
# ─────────────────────────────────────────────
@app.route("/api/detect/combined", methods=["POST"])
def combined_emotion():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No data provided"}), 400

        results = {}
        weights = data.get("weights", {"face": 0.6, "text": 0.4})

        # Face
        if "face" in data and data["face"]:
            img_bytes = base64.b64decode(data["face"])
            np_arr = np.frombuffer(img_bytes, np.uint8)
            frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
            if frame is not None:
                results["face"] = detect_face_emotion(frame)

        # Text
        if "text" in data and data["text"].strip():
            results["text"] = detect_text_emotion(data["text"])

        if not results:
            return jsonify({"error": "No valid modalities provided"}), 400

        # Weighted fusion
        emotion_scores = {}
        EMOTIONS = ["angry", "disgust", "fear", "happy", "sad", "surprise", "neutral"]
        total_weight = 0

        for modality, res in results.items():
            w = weights.get(modality, 1.0 / len(results))
            total_weight += w
            for emotion in EMOTIONS:
                score = res.get("scores", {}).get(emotion, 0)
                emotion_scores[emotion] = emotion_scores.get(emotion, 0) + score * w

        # Normalize
        if total_weight > 0:
            emotion_scores = {k: v / total_weight for k, v in emotion_scores.items()}

        dominant = max(emotion_scores, key=emotion_scores.get)

        return jsonify({
            "dominant_emotion": dominant,
            "confidence": round(emotion_scores[dominant], 4),
            "scores": {k: round(v, 4) for k, v in emotion_scores.items()},
            "mood_cluster": map_emotion_to_mood(dominant),
            "modalities_used": list(results.keys()),
            "individual_results": results
        })

    except Exception as e:
        logger.error(f"Combined detection error: {e}")
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    debug = os.environ.get("FLASK_ENV", "production") == "development"
    app.run(host="0.0.0.0", port=port, debug=debug)

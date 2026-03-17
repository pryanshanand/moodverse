"""
Mood Mapper
Maps raw emotion labels → K-Means mood clusters from Semester 1.
Also provides Spotify/YouTube query seeds for each cluster.
"""

# ── Emotion → Cluster Mapping ─────────────────────────────────────────────────
# Mirrors the 5-cluster K-Means model trained in Semester 1
EMOTION_TO_CLUSTER = {
    # Cluster 0 — Energetic / Happy
    "happy":    {"id": 0, "name": "Energetic",    "valence": "positive", "arousal": "high"},
    "surprise": {"id": 0, "name": "Energetic",    "valence": "positive", "arousal": "high"},

    # Cluster 1 — Calm / Neutral
    "neutral":  {"id": 1, "name": "Calm",         "valence": "neutral",  "arousal": "low"},

    # Cluster 2 — Melancholic / Sad
    "sad":      {"id": 2, "name": "Melancholic",  "valence": "negative", "arousal": "low"},

    # Cluster 3 — Tense / Angry
    "angry":    {"id": 3, "name": "Tense",        "valence": "negative", "arousal": "high"},
    "disgust":  {"id": 3, "name": "Tense",        "valence": "negative", "arousal": "high"},

    # Cluster 4 — Anxious / Fearful
    "fear":     {"id": 4, "name": "Anxious",      "valence": "negative", "arousal": "high"},
}

# ── Content Seeds per Cluster ─────────────────────────────────────────────────
CLUSTER_CONTENT_SEEDS = {
    0: {
        "spotify_genres":   ["pop", "dance", "happy", "upbeat"],
        "spotify_seed_query": "upbeat happy energetic",
        "youtube_queries":  ["happy music playlist", "feel good hits", "energetic workout music"],
        "wellness_tip":     "Great energy! Keep riding this wave 🎉",
        "color":            "#FFD700"
    },
    1: {
        "spotify_genres":   ["ambient", "chill", "acoustic", "study"],
        "spotify_seed_query": "calm relaxing chill",
        "youtube_queries":  ["chill lo-fi music", "relaxing background music", "calm piano"],
        "wellness_tip":     "You're in a balanced state. Perfect for focus or creative work ✨",
        "color":            "#87CEEB"
    },
    2: {
        "spotify_genres":   ["sad", "indie", "acoustic", "blues"],
        "spotify_seed_query": "sad emotional heartfelt",
        "youtube_queries":  ["sad songs playlist", "emotional music", "healing music for sadness"],
        "wellness_tip":     "It's okay to feel sad. Let music comfort you 💙",
        "color":            "#6495ED"
    },
    3: {
        "spotify_genres":   ["metal", "rock", "hip-hop", "intense"],
        "spotify_seed_query": "intense angry powerful",
        "youtube_queries":  ["intense workout music", "angry songs to let it out", "stress relief music"],
        "wellness_tip":     "Channel that energy. Try a breathing exercise to reset 🧘",
        "color":            "#FF4500"
    },
    4: {
        "spotify_genres":   ["meditation", "ambient", "nature", "calm"],
        "spotify_seed_query": "soothing anxiety relief calm",
        "youtube_queries":  ["anxiety relief music", "soothing meditation music", "calming nature sounds"],
        "wellness_tip":     "Try the 4-7-8 breathing technique: inhale 4s, hold 7s, exhale 8s 🌿",
        "color":            "#9370DB"
    },
}


def map_emotion_to_mood(emotion: str) -> dict:
    """
    Maps an emotion string to a full mood cluster descriptor.

    Args:
        emotion: One of angry/disgust/fear/happy/neutral/sad/surprise

    Returns:
        {
          "cluster_id": 0,
          "cluster_name": "Energetic",
          "valence": "positive",
          "arousal": "high",
          "content_seeds": { ... }
        }
    """
    emotion = emotion.lower().strip()
    cluster_info = EMOTION_TO_CLUSTER.get(emotion, EMOTION_TO_CLUSTER["neutral"])
    cid = cluster_info["id"]
    seeds = CLUSTER_CONTENT_SEEDS.get(cid, CLUSTER_CONTENT_SEEDS[1])

    return {
        "cluster_id":    cid,
        "cluster_name":  cluster_info["name"],
        "valence":       cluster_info["valence"],
        "arousal":       cluster_info["arousal"],
        "color":         seeds["color"],
        "wellness_tip":  seeds["wellness_tip"],
        "content_seeds": {
            "spotify_genres":    seeds["spotify_genres"],
            "spotify_query":     seeds["spotify_seed_query"],
            "youtube_queries":   seeds["youtube_queries"],
        }
    }


def get_all_clusters() -> list:
    """Returns all cluster definitions (useful for frontend display)."""
    return [
        {**{"cluster_id": cid}, **CLUSTER_CONTENT_SEEDS[cid]}
        for cid in sorted(CLUSTER_CONTENT_SEEDS.keys())
    ]

"""
test_api.py  —  Quick integration tests for the Flask ML service.
Run with:   python test_api.py         (assumes service on localhost:8000)
            python test_api.py --url http://your-host:8000
"""

import sys
import argparse
import base64
import json
import os
import numpy as np

try:
    import requests
except ImportError:
    print("Install requests: pip install requests")
    sys.exit(1)


def print_result(label: str, resp):
    status = "✅" if resp.status_code == 200 else "❌"
    print(f"\n{status} {label}  [{resp.status_code}]")
    try:
        data = resp.json()
        print(json.dumps(data, indent=2))
    except Exception:
        print(resp.text[:300])


def make_dummy_image_b64(w=100, h=100) -> str:
    """Generate a plain grey JPEG as base64."""
    import cv2
    frame = np.ones((h, w, 3), dtype=np.uint8) * 128
    _, buf = cv2.imencode(".jpg", frame)
    return base64.b64encode(buf.tobytes()).decode()


def make_dummy_wav_bytes() -> bytes:
    """Generate 1-second 440Hz sine wave WAV."""
    import struct, math
    sr, duration, freq = 16000, 1, 440
    samples = [int(32767 * math.sin(2 * math.pi * freq * t / sr))
               for t in range(sr * duration)]
    buf = struct.pack(f"<{len(samples)}h", *samples)
    # WAV header
    data_size = len(buf)
    header = struct.pack("<4sI4s4sIHHIIHH4sI",
        b"RIFF", 36 + data_size, b"WAVE", b"fmt ", 16,
        1, 1, sr, sr * 2, 2, 16, b"data", data_size)
    return header + buf


def run_tests(base_url: str):
    print(f"Testing service at {base_url}\n{'='*50}")

    # 1. Health
    r = requests.get(f"{base_url}/api/health")
    print_result("GET /api/health", r)

    # 2. Face detection
    img_b64 = make_dummy_image_b64()
    r = requests.post(f"{base_url}/api/detect/face",
                      json={"image": img_b64})
    print_result("POST /api/detect/face", r)

    # 3. Text emotion
    for text in ["I am feeling absolutely fantastic today!",
                 "I feel so sad and alone",
                 "I'm really angry and frustrated"]:
        r = requests.post(f"{base_url}/api/detect/text", json={"text": text})
        print_result(f"POST /api/detect/text  → '{text[:40]}'", r)

    # 4. Voice emotion
    wav_bytes = make_dummy_wav_bytes()
    r = requests.post(f"{base_url}/api/detect/voice",
                      files={"audio": ("test.wav", wav_bytes, "audio/wav")})
    print_result("POST /api/detect/voice", r)

    # 5. Combined
    r = requests.post(f"{base_url}/api/detect/combined", json={
        "face": img_b64,
        "text": "I feel great and energized",
        "weights": {"face": 0.6, "text": 0.4}
    })
    print_result("POST /api/detect/combined", r)

    # 6. Error cases
    r = requests.post(f"{base_url}/api/detect/face", json={})
    print_result("POST /api/detect/face  [missing image — expect 400]", r)

    r = requests.post(f"{base_url}/api/detect/text", json={"text": ""})
    print_result("POST /api/detect/text  [empty text — expect 400]", r)

    print("\n" + "="*50)
    print("Tests complete.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:8000")
    args = parser.parse_args()
    run_tests(args.url.rstrip("/"))

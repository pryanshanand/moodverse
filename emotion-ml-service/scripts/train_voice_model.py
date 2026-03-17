"""
train_voice_model.py
────────────────────
Train a voice emotion classifier on the RAVDESS dataset.
Saves the trained model to ../models/voice_clf.pkl

Usage:
    python train_voice_model.py --dataset /path/to/RAVDESS_Audio_Speech_Only
    python train_voice_model.py --dataset /path/to/RAVDESS --model rf    (Random Forest)
    python train_voice_model.py --dataset /path/to/RAVDESS --model svm   (SVM)

RAVDESS filename convention:
    03-01-01-01-01-01-01.wav
    Modality-VocalChannel-Emotion-Intensity-Statement-Repetition-Actor.wav
    Emotion codes: 01=neutral 02=calm 03=happy 04=sad 05=angry 06=fearful 07=disgust 08=surprised
"""

import os
import sys
import argparse
import pickle
import glob
import numpy as np
from pathlib import Path

# Add parent dir to path
sys.path.insert(0, str(Path(__file__).parent.parent))
from services.voice_emotion import _extract_features, EMOTION_LABELS

# RAVDESS emotion code → our label
RAVDESS_MAP = {
    "01": "neutral", "02": "neutral",  # calm → neutral
    "03": "happy",   "04": "sad",
    "05": "angry",   "06": "fear",
    "07": "disgust", "08": "surprise",
}


def load_ravdess(dataset_path: str):
    """Load all .wav files from RAVDESS directory, extract features + labels."""
    wav_files = glob.glob(os.path.join(dataset_path, "**", "*.wav"), recursive=True)
    if not wav_files:
        raise FileNotFoundError(f"No .wav files found in {dataset_path}")

    print(f"Found {len(wav_files)} audio files")
    X, y = [], []

    for i, fpath in enumerate(wav_files):
        fname = os.path.basename(fpath)
        parts = fname.replace(".wav", "").split("-")
        if len(parts) < 3:
            continue

        emotion_code = parts[2]
        label = RAVDESS_MAP.get(emotion_code)
        if label is None or label not in EMOTION_LABELS:
            continue

        try:
            with open(fpath, "rb") as f:
                audio_bytes = f.read()
            features = _extract_features(audio_bytes, filename=fname)
            X.append(features)
            y.append(EMOTION_LABELS.index(label))
            if (i + 1) % 100 == 0:
                print(f"  Processed {i+1}/{len(wav_files)} files...")
        except Exception as e:
            print(f"  ⚠ Skipping {fname}: {e}")

    return np.array(X), np.array(y)


def train(X, y, model_type="rf"):
    from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
    from sklearn.svm import SVC
    from sklearn.preprocessing import StandardScaler
    from sklearn.pipeline import Pipeline
    from sklearn.model_selection import train_test_split, cross_val_score

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    if model_type == "rf":
        clf = RandomForestClassifier(n_estimators=300, max_depth=None, random_state=42, n_jobs=-1)
    elif model_type == "svm":
        clf = SVC(kernel="rbf", probability=True, C=10, gamma="scale")
    elif model_type == "gb":
        clf = GradientBoostingClassifier(n_estimators=200, learning_rate=0.1, random_state=42)
    else:
        raise ValueError(f"Unknown model type: {model_type}")

    pipe = Pipeline([
        ("scaler", StandardScaler()),
        ("clf",   clf)
    ])

    print(f"\nTraining {model_type.upper()} on {len(X_train)} samples...")
    pipe.fit(X_train, y_train)

    train_acc = pipe.score(X_train, y_train)
    test_acc  = pipe.score(X_test, y_test)
    print(f"  Train accuracy: {train_acc:.3f}")
    print(f"  Test  accuracy: {test_acc:.3f}")

    return pipe


def main():
    parser = argparse.ArgumentParser(description="Train voice emotion model on RAVDESS")
    parser.add_argument("--dataset", required=True, help="Path to RAVDESS dataset root")
    parser.add_argument("--model",   default="rf",  choices=["rf", "svm", "gb"],
                        help="Classifier type (default: rf)")
    parser.add_argument("--output",  default=None,  help="Output model path")
    args = parser.parse_args()

    output_path = args.output or os.path.join(
        Path(__file__).parent.parent, "models", "voice_clf.pkl"
    )
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    print("=== RAVDESS Voice Emotion Training ===")
    print(f"Dataset: {args.dataset}")
    print(f"Model:   {args.model}")
    print(f"Output:  {output_path}\n")

    X, y = load_ravdess(args.dataset)
    print(f"\nLoaded {len(X)} samples, {X.shape[1]} features")

    model = train(X, y, model_type=args.model)

    with open(output_path, "wb") as f:
        pickle.dump(model, f)
    print(f"\n✅ Model saved to {output_path}")


if __name__ == "__main__":
    main()

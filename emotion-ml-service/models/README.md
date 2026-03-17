# This directory stores trained ML model files.
# Files placed here are auto-loaded by the services:
#
#   voice_clf.pkl   — Trained RandomForestClassifier for voice emotion
#                     (auto-generated on first run; replace with RAVDESS-trained model)
#
#   emotion_cnn/    — Optional: custom Keras model folder
#                     If present, face_emotion.py will attempt to load it
#                     instead of using the FER library's default model.
#
# To train on real data:
#   cd scripts/
#   python train_voice_model.py --dataset /path/to/RAVDESS
#   python train_face_model.py  --dataset /path/to/FER2013

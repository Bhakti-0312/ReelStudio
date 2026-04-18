import io
import cv2
import numpy as np
from deepface import DeepFace
from ultralytics import YOLO

# Pre-load singleton YOLO (runs once on startup)
yolo_model = YOLO("yolo11n.pt")

# ─── YOLO label → mood mapping (all 80 COCO classes) ──────────────────────────
YOLO_MOOD_MAP = {
    # People & Social
    "person":          ["People", "Social"],
    "tie":             ["Professional", "Social"],

    # Animals → Nature / Wholesome
    "bird":            ["Nature", "Peaceful"],
    "cat":             ["Cozy", "Wholesome"],
    "dog":             ["Wholesome", "Happy"],
    "horse":           ["Adventure", "Nature"],
    "sheep":           ["Calm", "Nature"],
    "cow":             ["Nature", "Rustic"],
    "elephant":        ["Adventure", "Epic"],
    "bear":            ["Wild", "Adventure"],
    "zebra":           ["Adventure", "Nature"],
    "giraffe":         ["Adventure", "Nature"],
    "teddy bear":      ["Wholesome", "Cozy"],

    # Food → Warm / Happy
    "banana":          ["Happy", "Warm"],
    "apple":           ["Fresh", "Warm"],
    "sandwich":        ["Social", "Happy"],
    "orange":          ["Warm", "Energetic"],
    "broccoli":        ["Fresh", "Healthy"],
    "carrot":          ["Fresh", "Happy"],
    "hot dog":         ["Social", "Party"],
    "pizza":           ["Social", "Happy"],
    "donut":           ["Happy", "Party"],
    "cake":            ["Celebration", "Happy"],
    "bottle":          ["Social"],
    "wine glass":      ["Romantic", "Social"],
    "cup":             ["Cozy", "Calm"],
    "fork":            ["Social"],
    "knife":           ["Intense"],
    "spoon":           ["Cozy"],
    "bowl":            ["Cozy", "Warm"],

    # Sports / Outdoors → Energetic / Adventure
    "bicycle":         ["Energetic", "Urban"],
    "motorcycle":      ["Energetic", "Adventure"],
    "skateboard":      ["Urban", "Energetic"],
    "surfboard":       ["Epic", "Adventure"],
    "skis":            ["Adventure", "Epic"],
    "snowboard":       ["Adventure", "Epic"],
    "sports ball":     ["Energetic", "Fun"],
    "frisbee":         ["Fun", "Energetic"],
    "kite":            ["Free", "Peaceful"],
    "baseball bat":    ["Energetic", "Urban"],
    "baseball glove":  ["Energetic"],
    "tennis racket":   ["Energetic"],

    # Vehicles → Urban / Travel
    "car":             ["Urban", "Travel"],
    "truck":           ["Urban"],
    "bus":             ["Urban"],
    "train":           ["Travel", "Adventure"],
    "airplane":        ["Travel", "Adventure"],
    "boat":            ["Chill", "Adventure"],
    "traffic light":   ["Urban"],
    "fire hydrant":    ["Urban"],
    "stop sign":       ["Urban"],
    "parking meter":   ["Urban"],

    # Indoor / Home → Cozy
    "chair":           ["Calm", "Cozy"],
    "couch":           ["Cozy", "Chill"],
    "bed":             ["Cozy", "Calm"],
    "dining table":    ["Social", "Warm"],
    "toilet":          ["Calm"],
    "sink":            ["Calm"],
    "refrigerator":    ["Calm"],
    "microwave":       ["Cozy"],
    "oven":            ["Warm", "Cozy"],
    "toaster":         ["Cozy"],
    "potted plant":    ["Nature", "Calm"],
    "vase":            ["Aesthetic", "Calm"],
    "clock":           ["Calm", "Nostalgic"],
    "scissors":        ["Creative"],
    "hair drier":      ["Energetic"],
    "toothbrush":      ["Fresh"],

    # Tech → Productive / Urban
    "tv":              ["Chill", "Social"],
    "laptop":          ["Productive", "Urban"],
    "mouse":           ["Productive"],
    "remote":          ["Chill"],
    "keyboard":        ["Productive"],
    "cell phone":      ["Social", "Urban"],

    # Books / Stationery → Creative / Calm
    "book":            ["Creative", "Calm"],

    # Travel accessories
    "backpack":        ["Adventure", "Travel"],
    "suitcase":        ["Travel", "Adventure"],
    "umbrella":        ["Chill", "Moody"],
    "handbag":         ["Social"],

    # Outdoor / Events
    "bench":           ["Peaceful", "Nostalgic"],
}

# ─── DeepFace emotion → mood mapping ──────────────────────────────────────────
EMOTION_MOOD_MAP = {
    "happy":    ["Happy", "Vibrant"],
    "surprise": ["Excited", "Vibrant"],
    "neutral":  ["Calm"],
    "sad":      ["Melancholic", "Moody"],
    "fear":     ["Dramatic", "Intense"],
    "disgust":  ["Dark", "Intense"],
    "angry":    ["Intense", "Energetic"],
}


def analyze_vibe(frame_bytes: bytes) -> list:
    """
    Accepts raw image bytes, analyses it entirely in RAM (no disk writes).
    Returns a list of human-readable mood tags.
    Pipeline: YOLO objects → DeepFace emotions → HSV color fallback.
    """
    nparr = np.frombuffer(frame_bytes, np.uint8)
    img   = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if img is None:
        return ["Vibrant"]

    mood_tags = []

    # ── 1. YOLO object detection ─────────────────────────────────────────────
    results = yolo_model.predict(img, verbose=False)
    detected_labels = set()
    for r in results:
        for box in r.boxes:
            class_id = int(box.cls[0])
            label    = yolo_model.names[class_id].lower()
            detected_labels.add(label)

    for label in detected_labels:
        moods = YOLO_MOOD_MAP.get(label, [])
        mood_tags.extend(moods)

    # ── 2. DeepFace emotion analysis ─────────────────────────────────────────
    try:
        emotions = DeepFace.analyze(
            img_path=img,
            actions=["emotion"],
            enforce_detection=False,
            silent=True,
        )
        for face in emotions:
            dominant = face.get("dominant_emotion", "").lower()
            mood_tags.extend(EMOTION_MOOD_MAP.get(dominant, []))

            # Also pull second strongest emotion if confidence gap is small
            all_em = face.get("emotion", {})
            if all_em:
                sorted_em = sorted(all_em.items(), key=lambda x: x[1], reverse=True)
                if len(sorted_em) >= 2:
                    second, second_score = sorted_em[1]
                    first_score = sorted_em[0][1]
                    if first_score - second_score < 25:   # close race
                        mood_tags.extend(EMOTION_MOOD_MAP.get(second.lower(), []))
    except Exception:
        pass   # No face detected — not an error

    # ── 3. HSV color analysis fallback ───────────────────────────────────────
    # Runs always; adds colour-based moods that complement object moods
    color_moods = _analyze_colors(img)
    mood_tags.extend(color_moods)

    # ── 4. De-duplicate and cap at 5 most meaningful moods ───────────────────
    seen    = set()
    ordered = []
    for m in mood_tags:
        if m not in seen:
            seen.add(m)
            ordered.append(m)

    return ordered[:5] if ordered else ["Vibrant"]


def _analyze_colors(img: np.ndarray) -> list:
    """
    Derives mood from dominant HSV statistics of the image.
    Returns 1-2 colour-based mood tags.
    """
    hsv      = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    h_ch     = hsv[:, :, 0].astype(float)    # hue     0-179
    s_ch     = hsv[:, :, 1].astype(float)    # sat     0-255
    v_ch     = hsv[:, :, 2].astype(float)    # value   0-255

    avg_h = float(np.mean(h_ch))
    avg_s = float(np.mean(s_ch))
    avg_v = float(np.mean(v_ch))

    moods = []

    # Saturation gate — very low sat means greyscale/muted
    if avg_s < 40:
        moods.append("Moody")
        return moods

    # High brightness + high saturation → Vibrant
    if avg_v > 180 and avg_s > 80:
        moods.append("Vibrant")

    # Low brightness → Dark / Moody
    if avg_v < 80:
        moods.append("Dark")
        return moods

    # Hue-based palette detection (OpenCV hue is 0-179, half of 0-360)
    if avg_h < 15 or avg_h > 160:          # reds
        moods.append("Warm")
    elif avg_h < 30:                        # orange
        moods.append("Energetic")
    elif avg_h < 45:                        # yellow/gold
        moods.append("Happy")
    elif avg_h < 75:                        # yellow-green / green
        moods.append("Fresh")
    elif avg_h < 100:                       # cyan / teal
        moods.append("Chill")
    elif avg_h < 140:                       # blue
        moods.append("Peaceful")
    else:                                   # purple / magenta
        moods.append("Romantic")

    # Golden-hour / sunset heuristic: warm + medium-high brightness
    if 10 <= avg_h <= 25 and avg_v > 140 and avg_s > 100:
        moods.append("Sunset")

    return moods

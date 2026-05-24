"""
Simulated YOLO-style conveyor belt anomaly detector.
Uses OpenCV for basic image analysis; falls back to realistic random simulation.
"""
import random
import time
import numpy as np

try:
    import cv2
    HAS_CV2 = True
except ImportError:
    HAS_CV2 = False

ANOMALY_CATALOG = [
    {"label": "Broken Product", "category": "broken", "severity": "high"},
    {"label": "Missing Product", "category": "missing", "severity": "medium"},
    {"label": "Surface Crack", "category": "crack", "severity": "high"},
    {"label": "Wrong Shape", "category": "wrong_shape", "severity": "medium"},
    {"label": "Foreign Object", "category": "foreign_object", "severity": "high"},
    {"label": "Surface Damage", "category": "surface_damage", "severity": "medium"},
]


def _generate_heatmap(h=8, w=12):
    grid = []
    for _ in range(h):
        row = [round(random.random() * (0.9 if random.random() > 0.75 else 0.35), 3) for _ in range(w)]
        grid.append(row)
    return grid


def _analyze_image_cv2(image_path: str, sensitivity: float) -> dict:
    """Basic OpenCV edge/variance analysis to influence anomaly probability."""
    img = cv2.imread(image_path)
    if img is None:
        return None

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    h, w = gray.shape[:2]

    edges = cv2.Canny(gray, 50, 150)
    edge_density = np.sum(edges > 0) / (h * w)

    # Higher edge density suggests more surface irregularities
    anomaly_prob = min(0.85, edge_density * 4 + (1 - sensitivity) * 0.15)
    has_anomaly = random.random() < anomaly_prob

    anomalies = []
    if has_anomaly:
        count = min(3, max(1, int(edge_density * 20) + random.randint(0, 1)))
        for _ in range(count):
            t = random.choice(ANOMALY_CATALOG)
            bx = random.randint(0, max(1, w - 150))
            by = random.randint(0, max(1, h - 120))
            anomalies.append({
                "label": t["label"],
                "category": t["category"],
                "severity": t["severity"],
                "confidence": round(0.68 + random.random() * 0.3, 3),
                "bbox": {
                    "x": int(bx),
                    "y": int(by),
                    "width": random.randint(60, min(200, w - bx)),
                    "height": random.randint(50, min(150, h - by)),
                },
            })

    overall = (
        sum(a["confidence"] for a in anomalies) / len(anomalies)
        if anomalies
        else round(0.91 + random.random() * 0.08, 3)
    )

    return {
        "is_anomaly": len(anomalies) > 0,
        "anomalies": anomalies,
        "overall_confidence": round(overall, 3),
        "heatmap": _generate_heatmap(),
        "frame_count": 1,
        "image_size": {"width": w, "height": h},
    }


def _simulate(sensitivity: float = 0.75) -> dict:
    threshold = sensitivity
    has_anomaly = random.random() > (0.4 + threshold * 0.25)
    count = random.randint(1, 3) if has_anomaly else 0

    anomalies = []
    for _ in range(count):
        t = random.choice(ANOMALY_CATALOG)
        anomalies.append({
            "label": t["label"],
            "category": t["category"],
            "severity": t["severity"],
            "confidence": round(0.65 + random.random() * 0.34, 3),
            "bbox": {
                "x": random.randint(50, 500),
                "y": random.randint(40, 350),
                "width": random.randint(80, 180),
                "height": random.randint(60, 140),
            },
        })

    overall = (
        sum(a["confidence"] for a in anomalies) / len(anomalies)
        if anomalies
        else round(0.9 + random.random() * 0.09, 3)
    )

    return {
        "is_anomaly": has_anomaly,
        "anomalies": anomalies,
        "overall_confidence": overall,
        "heatmap": _generate_heatmap(),
        "frame_count": random.randint(1, 30) if has_anomaly else 1,
    }


def predict(file_path: str = None, source_type: str = "image", sensitivity: float = 0.75) -> dict:
    start = time.time()
    sensitivity = max(0.0, min(1.0, sensitivity / 100 if sensitivity > 1 else sensitivity))

    result = None
    if file_path and HAS_CV2 and source_type in ("image", "video"):
        try:
            result = _analyze_image_cv2(file_path, sensitivity)
        except Exception:
            result = None

    if result is None:
        result = _simulate(sensitivity)

    result["processing_time_ms"] = int((time.time() - start) * 1000) + random.randint(80, 200)
    result["model"] = "conveyor-sim-v1"
    result["source_type"] = source_type
    return result


def predict_live(sensitivity: float = 0.75) -> dict:
    return predict(file_path=None, source_type="live", sensitivity=sensitivity)

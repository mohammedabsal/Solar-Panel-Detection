import cv2
import numpy as np
import time
import os
from pathlib import Path
from .model import SolarDetector

def boxes_from_result(result, names=None):
    detections = []
    # ultralytics result parsing
    for r in result:
        boxes = r.boxes
        if boxes is None:
            continue
        for box in boxes:
            xyxy = box.xyxy[0].tolist()
            conf = float(box.conf[0]) if hasattr(box, 'conf') else float(box.conf)
            cls = int(box.cls[0]) if hasattr(box, 'cls') else int(box.cls)
            detections.append({
                "bbox": xyxy,
                "confidence": conf,
                "class": cls,
                "label": names.get(cls, str(cls)) if isinstance(names, dict) else str(cls),
            })
    return detections


def sahi_boxes_from_prediction(prediction):
    detections = []
    for object_prediction in prediction.object_prediction_list:
        bbox = object_prediction.bbox.to_xyxy()
        category_name = object_prediction.category.name if object_prediction.category else 'object'
        category_id = object_prediction.category.id if object_prediction.category else -1
        detections.append({
            'bbox': [float(bbox[0]), float(bbox[1]), float(bbox[2]), float(bbox[3])],
            'confidence': float(object_prediction.score.value),
            'class': int(category_id),
            'label': category_name,
        })
    return detections


def draw_boxes(image: np.ndarray, detections: list):
    for d in detections:
        x1, y1, x2, y2 = map(int, d['bbox'][:4])
        conf = d['confidence']
        label = d.get('label', 'panel')
        cv2.rectangle(image, (x1, y1), (x2, y2), (0, 200, 255), 2)
        cv2.putText(image, f"{label} {conf:.2f}", (x1, y1 - 6), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255,255,255), 1)
    return image


def predict_sahi(image: np.ndarray, detector: SolarDetector, conf_thresh: float):
    try:
        import importlib

        auto_model_module = importlib.import_module('sahi.auto_model')
        predict_module = importlib.import_module('sahi.predict')
        AutoDetectionModel = auto_model_module.AutoDetectionModel
        get_sliced_prediction = predict_module.get_sliced_prediction
    except Exception:
        return []

    detection_model = AutoDetectionModel.from_pretrained(
        model_type='ultralytics',
        model_path=detector.weights_path,
        confidence_threshold=conf_thresh,
        device=detector.device,
    )

    prediction = get_sliced_prediction(
        image,
        detection_model,
        slice_height=640,
        slice_width=640,
        overlap_height_ratio=0.2,
        overlap_width_ratio=0.2,
    )
    return sahi_boxes_from_prediction(prediction)


def process_image_bytes(image_bytes: bytes, detector: SolarDetector, conf_thresh: float = 0.15):
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Unable to decode image data")
    height, width = img.shape[:2]
    use_sahi = max(height, width) >= 1400
    start = time.time()
    results = detector.predict(img, conf=conf_thresh, imgsz=1280)
    detections = boxes_from_result(results, getattr(detector.model, 'names', None))

    if not detections or use_sahi:
        sliced_detections = predict_sahi(img, detector, conf_thresh)
        if sliced_detections:
            detections = sliced_detections

    elapsed = time.time() - start
    timestamp = int(time.time())
    original_name = f"original_{timestamp}.jpg"
    processed_name = f"processed_{timestamp}.jpg"

    backend_dir = Path(__file__).resolve().parent.parent
    uploads_dir = backend_dir / "uploads"
    outputs_dir = backend_dir / "outputs"
    uploads_dir.mkdir(parents=True, exist_ok=True)
    outputs_dir.mkdir(parents=True, exist_ok=True)

    original_path = uploads_dir / original_name
    processed_path = outputs_dir / processed_name

    cv2.imwrite(str(original_path), img)
    img_out = draw_boxes(img.copy(), detections)
    cv2.imwrite(str(processed_path), img_out)
    return {
        "detections": detections,
        "count": len(detections),
        "inference_time": elapsed,
        "original_image_path": str(original_path),
        "processed_image_path": str(processed_path),
        "original_image_url": f"/uploads/{original_name}",
        "processed_image_url": f"/outputs/{processed_name}",
    }


def process_video_file(video_path: str, detector: SolarDetector, conf_thresh: float = 0.15):
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise ValueError("Unable to open video file")
    fps = cap.get(cv2.CAP_PROP_FPS) or 25
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    backend_dir = Path(__file__).resolve().parent.parent
    outputs_dir = backend_dir / "outputs"
    outputs_dir.mkdir(parents=True, exist_ok=True)
    out_name = outputs_dir / f"video_{int(time.time())}.mp4"
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(str(out_name), fourcc, fps, (width, height))
    frame_idx = 0
    total_detections = 0
    start_total = time.time()
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        results = detector.predict(frame, conf=conf_thresh, imgsz=1280)
        detections = boxes_from_result(results, getattr(detector.model, 'names', None))
        total_detections += len(detections)
        frame_out = draw_boxes(frame, detections)
        writer.write(frame_out)
        frame_idx += 1
    cap.release()
    writer.release()
    total_time = time.time() - start_total
    return {
        "frames": frame_idx,
        "total_detections": total_detections,
        "processing_time": total_time,
        "output_path": str(out_name),
        "processed_video_url": f"/outputs/{out_name.name}",
    }

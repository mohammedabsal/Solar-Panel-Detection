import os
from pathlib import Path
from typing import Optional

class SolarDetector:
    """Wrapper for YOLOv8 model loading and inference.

    Tries to load local weights first, then falls back to huggingface download.
    """

    def __init__(self, weights_path: Optional[str] = None, device: str = "cpu", model_source: Optional[str] = None):
        self.weights_path = weights_path
        self.device = device
        self.model = None
        self.model_loaded = False
        self.default_conf = float(os.getenv("YOLO_CONF", "0.15"))
        self.default_imgsz = int(os.getenv("YOLO_IMGSZ", "1280"))
        self.model_source = model_source or os.getenv("YOLO_MODEL_SOURCE", "finloop/yolov8s-seg-solar-panels")
        self._load()

    def _load(self):
        try:
            from ultralytics import YOLO
        except Exception:
            self.model_loaded = False
            return

        # Prefer the exact Ultralytics model source requested by the user.
        try:
            self.model = YOLO(self.model_source)
            self.model_loaded = True
            return
        except Exception:
            self.model = None
            self.model_loaded = False

        # If path provided and exists, load directly
        if self.weights_path and os.path.exists(self.weights_path):
            self.model = YOLO(self.weights_path)
            self.model_loaded = True
            return

        # Prefer a local finetuned model if available in the backend tree
        fallback_paths = [
            Path(__file__).resolve().parents[1] / "weights" / "finetuned-yolov8s.pt",
            Path(__file__).resolve().parents[3] / "SolarPanel Detection" / "weights" / "finetuned-yolov8s.pt",
        ]
        for path in fallback_paths:
            if path.exists():
                self.weights_path = str(path)
                self.model = YOLO(self.weights_path)
                self.model_loaded = True
                return

        # Try to download from Hugging Face repo by name
        try:
            from huggingface_hub import snapshot_download
            repo_id = os.getenv("HF_REPO", "Rynutty/Solar-Panel-Detection")
            cache_dir = os.path.join(os.path.dirname(__file__), "..", "weights")
            os.makedirs(cache_dir, exist_ok=True)
            snapshot = snapshot_download(repo_id=repo_id, cache_dir=cache_dir, allow_patterns=["*.pt"])
            # pick first .pt
            for root, _, files in os.walk(snapshot):
                for f in files:
                    if f.endswith('.pt'):
                        self.weights_path = os.path.join(root, f)
                        break
                if self.weights_path:
                    break
            if self.weights_path:
                self.model = YOLO(self.weights_path)
                self.model_loaded = True
        except Exception:
            self.model_loaded = False

    def predict(self, img, conf: Optional[float] = None, imgsz: Optional[int] = None, device: Optional[str] = None):
        if not self.model_loaded:
            raise RuntimeError("Model not loaded")
        device = device or self.device
        results = self.model.predict(
            img,
            conf=self.default_conf if conf is None else conf,
            imgsz=self.default_imgsz if imgsz is None else imgsz,
            device=device,
            verbose=False,
        )
        return results

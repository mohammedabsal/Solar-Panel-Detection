from fastapi import FastAPI, UploadFile, File, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from inference.model import SolarDetector
from inference.process import process_image_bytes, process_video_file
import uvicorn
import os
from pathlib import Path

app = FastAPI(title="Solar Panel Detection API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent
DEFAULT_MODEL_PATHS = [
    os.getenv("MODEL_PATH"),
    str(BACKEND_DIR / "weights" / "finetuned-yolov8s.pt"),
    str(PROJECT_ROOT.parent / "SolarPanel Detection" / "weights" / "finetuned-yolov8s.pt"),
]
MODEL_SOURCE = os.getenv("YOLO_MODEL_SOURCE", "finloop/yolov8s-seg-solar-panels")


def resolve_model_path() -> str:
    for candidate in DEFAULT_MODEL_PATHS:
        if candidate and Path(candidate).exists():
            return candidate
    return str(BACKEND_DIR / "weights" / "finetuned-yolov8s.pt")


MODEL_PATH = resolve_model_path()

detector = SolarDetector(weights_path=MODEL_PATH, model_source=MODEL_SOURCE)

UPLOADS_DIR = BACKEND_DIR / "uploads"
OUTPUTS_DIR = BACKEND_DIR / "outputs"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)

app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")
app.mount("/outputs", StaticFiles(directory=str(OUTPUTS_DIR)), name="outputs")


@app.post("/upload/image")
async def upload_image(file: UploadFile = File(...), background_tasks: BackgroundTasks = None):
    if not (file.content_type or "").startswith("image/"):
        raise HTTPException(status_code=400, detail="File is not an image")
    try:
        contents = await file.read()
        result = process_image_bytes(contents, detector)
        return result
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Image processing failed") from exc


@app.post("/upload/video")
async def upload_video(file: UploadFile = File(...), background_tasks: BackgroundTasks = None):
    if not (file.content_type or "").startswith("video/"):
        raise HTTPException(status_code=400, detail="File is not a video")
    try:
        out_path = os.path.join("uploads", file.filename)
        os.makedirs("uploads", exist_ok=True)
        with open(out_path, "wb") as f:
            f.write(await file.read())
        # Process in background for longer jobs
        result = process_video_file(out_path, detector)
        return result
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Video processing failed") from exc


@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": detector.model_loaded}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

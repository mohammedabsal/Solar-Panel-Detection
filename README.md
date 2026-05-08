# Solar Panel Detection Platform

This repository provides a starter AI SaaS platform for detecting solar panels in images and videos using a finetuned YOLOv8 model.

Structure:

- backend/: FastAPI backend with YOLOv8 inference and video processing
- frontend/: Next.js 15 frontend with Tailwind CSS and a polished UI
- docker-compose.yml: development compose for backend

Setup (backend):

1. Copy weights into `backend/weights/finetuned-yolov8s.pt` or set `MODEL_PATH`.
2. Create a virtualenv and install:

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r backend/requirements.txt
```

Run backend:

```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Docker:

```bash
docker-compose up --build
```

This scaffold includes:
- Model wrapper to auto-download weights from Hugging Face
- Image and video upload endpoints
- OpenCV-based processing pipeline with bounding box rendering
- Next.js frontend with upload UI and result preview

Future work:
- Add SAHI slicing for large images
- Add tracking (ByteTrack) for videos
- Add GPU support in Dockerfile and compose
- Expand analytics and history persistence

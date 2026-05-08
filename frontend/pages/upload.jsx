import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import UploadDropzone from '../components/UploadDropzone'
import DashboardStat from '../components/DashboardStat'
import DashboardShell from '../components/DashboardShell'

export default function Upload() {
  const [result, setResult] = useState(null)
  const [viewer, setViewer] = useState(null)
  const backendBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
  const originalImageUrl = result?.original_image_url ? `${backendBase}${result.original_image_url}` : ''
  const processedImageUrl = result?.processed_image_url ? `${backendBase}${result.processed_image_url}` : ''

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setViewer(null)
      }
    }

    if (viewer) {
      window.addEventListener('keydown', handleKeyDown)
    }

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [viewer])

  const stats = result
    ? [
        { label: 'Panels detected', value: result.count ?? 0, hint: 'Total objects found in the frame', accent: 'from-emerald-500 to-teal-600' },
        { label: 'Inference time', value: `${Number(result.inference_time || 0).toFixed(2)}s`, hint: 'Processing runtime for the upload', accent: 'from-cyan-500 to-sky-600' },
        { label: 'Output file', value: result.processed_image_url || result.output_path ? 'Ready' : 'Pending', hint: 'Annotated media exported to disk', accent: 'from-violet-500 to-fuchsia-600' },
      ]
    : [
        { label: 'Panels detected', value: '—', hint: 'Run an upload to populate metrics', accent: 'from-emerald-500 to-teal-600' },
        { label: 'Inference time', value: '—', hint: 'Waiting for model inference', accent: 'from-cyan-500 to-sky-600' },
        { label: 'Output file', value: '—', hint: 'Processed file will appear here', accent: 'from-violet-500 to-fuchsia-600' },
      ]

  const detections = result?.detections || []

  function openViewer(src, title) {
    if (!src) {
      return
    }

    setViewer({ src, title })
  }

  return (
    <DashboardShell activePath="/upload" title="Detection workspace" subtitle="Upload Dashboard">
      <div className="layout-grid layout-grid--upload">
        <section className="panel">
          <div className="panel__card">
            <p className="section-label">Upload panel</p>
            <h2 className="panel__title">Image and video ingestion</h2>
            <p className="panel__copy">
              The upload flow sends your file to FastAPI, runs YOLO inference, and returns the annotated output and detection metadata.
            </p>
            <UploadDropzone onResult={setResult} />
          </div>

          <div className="soft-grid">
            <div className="soft-card">
              <p className="soft-card__label">Supported inputs</p>
              <p className="soft-card__text">JPG, PNG, MP4, MOV, WebM</p>
            </div>
            <div className="soft-card">
              <p className="soft-card__label">Model mode</p>
              <p className="soft-card__text">Finetuned YOLOv8 solar detector</p>
            </div>
          </div>
        </section>

        <section className="side-panel">
          <div className="metrics-grid">
            {stats.map((item) => (
              <DashboardStat key={item.label} {...item} />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="result-card"
          >
            <div className="result-head">Detection preview</div>
            <h2 className="section-title">Annotated output summary</h2>

            {result ? (
              <div className="result-grid">
                <div className="panel__card panel__card--summary">
                  <p className="meta-label">Processed asset</p>
                  <p className="result-meta">{result.processed_image_path || result.output_path}</p>
                  <div className="result-grid__meta">
                    <div className="result-metric">
                      <p className="result-metric__label">Count</p>
                      <p className="result-metric__value">{result.count ?? 0}</p>
                    </div>
                    <div className="result-metric">
                      <p className="result-metric__label">Time</p>
                      <p className="result-metric__value">{Number(result.inference_time || 0).toFixed(2)}s</p>
                    </div>
                    <div className="result-metric">
                      <p className="result-metric__label">Status</p>
                      <p className="result-metric__value" style={{ color: '#6ee7b7' }}>Complete</p>
                    </div>
                  </div>
                </div>

                <div className="panel__card panel__card--compare">
                  <p className="meta-label">Image compare</p>
                  <div className="compare-grid">
                    <div className="compare-card">
                      <p className="compare-card__label">Original image</p>
                      {originalImageUrl ? (
                        <button
                          type="button"
                          className="compare-card__button"
                          onClick={() => openViewer(originalImageUrl, 'Original image')}
                          aria-label="Click to view original image"
                        >
                          <img className="compare-card__image" src={originalImageUrl} alt="Original uploaded solar image" />
                          <span className="compare-card__hint">Click to view</span>
                        </button>
                      ) : (
                        <div className="empty-state">Original image preview is available for image uploads.</div>
                      )}
                    </div>

                    <div className="compare-card">
                      <p className="compare-card__label">Processed image</p>
                      {processedImageUrl ? (
                        <button
                          type="button"
                          className="compare-card__button"
                          onClick={() => openViewer(processedImageUrl, 'Processed image')}
                          aria-label="Click to view processed image"
                        >
                          <img className="compare-card__image" src={processedImageUrl} alt="Processed solar detection output" />
                          <span className="compare-card__hint">Click to view</span>
                        </button>
                      ) : (
                        <div className="empty-state">Processed image preview will appear here after detection.</div>
                      )}
                    </div>
                  </div>

                  <div style={{ marginTop: 16 }}>
                    <p className="meta-label">Detections</p>
                    <div className="result-list">
                      {detections.length > 0 ? (
                        detections.map((d, index) => (
                          <div key={`${d.class}-${index}`} className="result-item">
                            <div className="result-item__row">
                              <span>Panel #{index + 1}</span>
                              <span className="result-item__badge">{Number(d.confidence || 0).toFixed(2)} confidence</span>
                            </div>
                            <p className="result-meta">BBox: {d.bbox?.map((value) => Number(value).toFixed(0)).join(', ')}</p>
                          </div>
                        ))
                      ) : (
                        <div className="empty-state">No detections yet. Upload an image or video to populate this view.</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="empty-state">Upload a file to generate detection metrics, bounding-box data, and a processed output path.</div>
            )}
          </motion.div>
        </section>
      </div>

      {viewer ? (
        <button type="button" className="image-viewer" onClick={() => setViewer(null)} aria-label="Close image viewer">
          <div className="image-viewer__panel" onClick={(event) => event.stopPropagation()}>
            <div className="image-viewer__head">
              <div>
                <p className="meta-label">Image preview</p>
                <h3 className="image-viewer__title">{viewer.title}</h3>
              </div>
              <span className="image-viewer__close">Press Esc to close</span>
            </div>
            <img className="image-viewer__image" src={viewer.src} alt={viewer.title} />
          </div>
        </button>
      ) : null}
    </DashboardShell>
  )
}

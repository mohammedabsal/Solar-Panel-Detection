import { useRef, useState } from 'react'

export default function UploadDropzone({ onResult }) {
  const inputRef = useRef()
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function uploadFile(file) {
    if (!file) {
      return
    }

    setUploading(true)
    setError('')

    try {
      const form = new FormData()
      form.append('file', file)
      const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      const endpoint = file.type.startsWith('image/') ? `${base}/upload/image` : `${base}/upload/video`
      const res = await fetch(endpoint, { method: 'POST', body: form })
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail || 'Upload failed')
      }

      onResult && onResult(data)
    } catch (uploadError) {
      setError(uploadError.message || 'Unexpected upload error')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            inputRef.current.click()
          }
        }}
        className="dropzone"
      >
        <div className="dropzone__glow" />
        <div className="dropzone__content">
          <div className="dropzone__icon">
            ⬆
          </div>
          <h3 className="dropzone__title">Drag & drop a file</h3>
          <p className="dropzone__copy">
            Images and videos are supported. The backend will process the file and return annotated results.
          </p>

          <div className="pill-row">
            <span className="pill">Images</span>
            <span className="pill">Videos</span>
            <span className="pill">AI inference</span>
          </div>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              inputRef.current.click()
            }}
            className="dropzone__button"
          >
            Choose file
          </button>

          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept="image/*,video/*"
            onChange={(e) => uploadFile(e.target.files?.[0])}
          />
        </div>
      </div>

      {uploading && (
        <div className="status-banner">
          Uploading and running inference…
        </div>
      )}

      {error && (
        <div className="error-banner">
          {error}
        </div>
      )}
    </div>
  )
}

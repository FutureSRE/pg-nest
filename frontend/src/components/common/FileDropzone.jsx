import { useId, useRef, useState } from 'react'
import { CloudUpload } from 'lucide-react'
import { cx } from '@/components/ui/cx'

const MB = 1024 * 1024

/**
 * Drag-and-drop file picker with client-side type/size validation.
 * Files never leave the browser in Phase 1.
 */
export default function FileDropzone({ accept = '.pdf,.jpg,.jpeg,.png', maxSizeMB = 5, onFile, disabled, compact = false }) {
  const inputId = useId()
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')

  const allowed = accept.split(',').map((ext) => ext.trim().toLowerCase())

  const handleFiles = (files) => {
    const file = files?.[0]
    if (!file) return
    const ext = `.${file.name.split('.').pop().toLowerCase()}`
    if (!allowed.includes(ext)) {
      setError(`Unsupported file type. Allowed: ${allowed.join(', ')}`)
      return
    }
    if (file.size > maxSizeMB * MB) {
      setError(`File is too large. Maximum size is ${maxSizeMB} MB.`)
      return
    }
    setError('')
    onFile(file)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div>
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          if (!disabled) handleFiles(e.dataTransfer.files)
        }}
        className={cx(
          'flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed text-center transition',
          compact ? 'gap-1 px-4 py-4' : 'gap-2 px-6 py-8',
          dragging ? 'border-brand-500 bg-brand-50' : 'border-slate-300 bg-slate-50/60 hover:border-brand-400 hover:bg-brand-50/40',
          disabled && 'pointer-events-none opacity-60',
        )}
      >
        <CloudUpload className={cx('text-brand-600', compact ? 'size-5' : 'size-7')} />
        <p className="text-sm font-medium text-slate-800">
          <span className="text-brand-700">Click to upload</span> or drag and drop
        </p>
        <p className="text-xs text-slate-500">
          {allowed.join(', ').toUpperCase().replaceAll('.', '')} · up to {maxSizeMB} MB
        </p>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          className="sr-only"
          disabled={disabled}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </label>
      {error && <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  )
}

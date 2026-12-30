import { CheckCircle2, Trash2, UploadCloud, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { cn } from '../../lib/cn'
import { Button } from './Button'
import { Progress } from './Progress'

export interface UploadedFile {
  id: string
  file: File
  progress: number
  status: 'uploading' | 'completed' | 'error'
  error?: string
}

interface FileUploadCardProps {
  className?: string
  files: UploadedFile[]
  onFilesChange: (files: File[]) => void
  onFileRemove: (id: string) => void
  onClose?: () => void
  accept?: string
  hint?: string
  disabled?: boolean
}

const cardMotion = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

const fileItemMotion = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 },
}

function formatFileSize(bytes: number) {
  if (bytes === 0) return '0 КБ'
  const k = 1024
  const sizes = ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ']
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1)
  return `${parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`
}

function fileBadge(file: File) {
  const ext = file.name.split('.').pop()?.toUpperCase()
  if (ext && ext.length <= 4) return ext
  const subtype = file.type.split('/')[1]?.toUpperCase()
  return subtype?.slice(0, 3) || 'FILE'
}

function statusLabel(file: UploadedFile) {
  if (file.status === 'uploading') return 'Читаем файл...'
  if (file.status === 'error') return file.error ?? 'Ошибка'
  return 'Готово'
}

export function FileUploadCard({
  className,
  files = [],
  onFilesChange,
  onFileRemove,
  onClose,
  accept,
  hint = 'CSV и Excel XLSX, до 50 МБ.',
  disabled = false,
}: FileUploadCardProps) {
  const reduceMotion = useReducedMotion()
  const [isDragging, setIsDragging] = useState(false)
  const dragDepth = useRef(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function emitFiles(list: FileList | File[] | null) {
    const next = Array.from(list ?? [])
    if (next.length > 0) onFilesChange(next)
  }

  function handleDragEnter(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    event.stopPropagation()
    if (disabled) return
    dragDepth.current += 1
    setIsDragging(true)
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    event.stopPropagation()
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setIsDragging(false)
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    event.stopPropagation()
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    event.stopPropagation()
    dragDepth.current = 0
    setIsDragging(false)
    if (disabled) return
    emitFiles(event.dataTransfer.files)
  }

  function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    emitFiles(event.target.files)
    event.target.value = ''
  }

  function triggerFileSelect() {
    if (disabled) return
    fileInputRef.current?.click()
  }

  return (
    <motion.div
      variants={cardMotion}
      initial={reduceMotion ? false : 'hidden'}
      animate="visible"
      transition={{ duration: reduceMotion ? 0 : 0.3 }}
      className={cn('file-upload-card', className)}
    >
      <div className="file-upload-body">
        <div className="file-upload-head">
          <div className="file-upload-title">
            <div className="file-upload-mark">
              <UploadCloud size={22} aria-hidden="true" />
            </div>
            <div>
              <h3>Загрузить файлы</h3>
              <p>Выберите перечень договоров или перетащите его сюда</p>
            </div>
          </div>
          {onClose ? (
            <button type="button" className="icon-btn" aria-label="Закрыть" onClick={onClose}>
              <X size={16} />
            </button>
          ) : null}
        </div>

        <div
          className={cn('file-upload-drop', isDragging && 'over', disabled && 'disabled')}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={triggerFileSelect}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              triggerFileSelect()
            }
          }}
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            className="file-input"
            onChange={handleFileSelect}
            onClick={(event) => event.stopPropagation()}
          />
          <UploadCloud size={36} aria-hidden="true" />
          <p>Выберите файл или перетащите его сюда</p>
          <span>{hint}</span>
          <Button type="button" variant="secondary" disabled={disabled}>
            Обзор
          </Button>
        </div>
      </div>

      {files.length > 0 ? (
        <div className="file-upload-list">
          <ul>
            <AnimatePresence initial={false}>
              {files.map((item) => (
                <motion.li
                  key={item.id}
                  variants={fileItemMotion}
                  initial={reduceMotion ? false : 'hidden'}
                  animate="visible"
                  exit="hidden"
                  layout={!reduceMotion}
                  transition={reduceMotion ? { duration: 0 } : undefined}
                >
                  <div className="file-upload-item">
                    <div className="file-upload-ext">{fileBadge(item.file)}</div>
                    <div className="file-upload-meta">
                      <p>{item.file.name}</p>
                      <div className="hint">
                        {item.status === 'uploading' ? (
                          <span>
                            {formatFileSize((item.file.size * item.progress) / 100)} из{' '}
                            {formatFileSize(item.file.size)}
                          </span>
                        ) : (
                          <span>{formatFileSize(item.file.size)}</span>
                        )}
                        <span className="file-upload-dot">•</span>
                        <span
                          className={cn(
                            item.status === 'uploading' && 'is-uploading',
                            item.status === 'completed' && 'is-done',
                            item.status === 'error' && 'is-error',
                          )}
                        >
                          {statusLabel(item)}
                        </span>
                      </div>
                      {item.status === 'uploading' ? <Progress value={item.progress} /> : null}
                    </div>
                  </div>
                  <div className="file-upload-actions">
                    {item.status === 'completed' ? (
                      <CheckCircle2 size={18} className="file-upload-ok" aria-hidden="true" />
                    ) : null}
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Убрать ${item.file.name}`}
                      onClick={() => onFileRemove(item.id)}
                    >
                      {item.status === 'completed' ? <Trash2 size={16} /> : <X size={16} />}
                    </button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      ) : null}
    </motion.div>
  )
}

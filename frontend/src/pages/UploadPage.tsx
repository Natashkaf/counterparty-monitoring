import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { previewUpload, uploadContracts } from '../api/client'
import type { ColumnMapping, UploadPreview, UploadResult } from '../api/types'
import { ErrorState, LoadingState } from '../components/UiState'
import { PageHeader } from '../components/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { FileUploadCard, type UploadedFile } from '../components/ui/FileUploadCard'
import { Select } from '../components/ui/Select'
import { TableWrap } from '../components/TableWrap'
import { useToast } from '../notifications/toast-context'

const mappingFields: Array<{ key: keyof ColumnMapping; label: string; required?: boolean }> = [
  { key: 'number', label: 'Номер договора', required: true },
  { key: 'inn', label: 'ИНН', required: true },
  { key: 'ownerEmail', label: 'Email ответственного', required: true },
  { key: 'name', label: 'Наименование' },
  { key: 'title', label: 'Предмет договора' },
]

const MAX_FILE_SIZE = 50 * 1024 * 1024
const ACCEPT = '.csv,.xlsx,.xls,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

function isSpreadsheet(file: File) {
  const name = file.name.toLowerCase()
  return name.endsWith('.csv') || name.endsWith('.xlsx') || name.endsWith('.xls')
}

function fileId(file: File) {
  return `${file.name}-${file.size}-${file.lastModified}`
}

export function UploadPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [file, setFile] = useState<File | null>(null)
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [preview, setPreview] = useState<UploadPreview | null>(null)
  const [mapping, setMapping] = useState<ColumnMapping | null>(null)
  const [result, setResult] = useState<UploadResult | null>(null)
  const [error, setError] = useState('')

  const previewMutation = useMutation({
    mutationFn: previewUpload,
    onSuccess: (data) => {
      setPreview(data)
      setMapping(data.suggestedMapping)
      setError('')
      setResult(null)
      setFiles((current) =>
        current.map((item) => ({ ...item, progress: 100, status: 'completed', error: undefined })),
      )
    },
    onError: (err) => {
      const message = err instanceof Error ? err.message : 'Не удалось прочитать файл'
      setPreview(null)
      setMapping(null)
      setError(message)
      setFiles((current) =>
        current.map((item) => ({ ...item, progress: 0, status: 'error', error: message })),
      )
    },
  })

  const uploadMutation = useMutation({
    mutationFn: () => {
      if (!file || !mapping) throw new Error('Сначала выберите файл')
      return uploadContracts(file, mapping)
    },
    onSuccess: async (data) => {
      setResult(data)
      setError('')
      setFiles((current) =>
        current.map((item) => ({ ...item, progress: 100, status: 'completed', error: undefined })),
      )
      toast.push(
        data.rowsError > 0 ? 'Загрузка завершена с ошибками' : 'Перечень загружен',
        data.rowsError > 0 ? 'error' : 'success',
      )
      await queryClient.invalidateQueries({ queryKey: ['contracts'] })
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      await queryClient.invalidateQueries({ queryKey: ['uploads'] })
    },
    onError: (err) => {
      const message = err instanceof Error ? err.message : 'Ошибка загрузки'
      setResult(null)
      setError(message)
      setFiles((current) =>
        current.map((item) => ({ ...item, progress: 0, status: 'error', error: message })),
      )
    },
  })

  useEffect(() => {
    if (!previewMutation.isPending && !uploadMutation.isPending) return
    const timer = window.setInterval(() => {
      setFiles((current) =>
        current.map((item) =>
          item.status === 'uploading'
            ? { ...item, progress: Math.min(90, item.progress + 14) }
            : item,
        ),
      )
    }, 80)
    return () => window.clearInterval(timer)
  }, [previewMutation.isPending, uploadMutation.isPending])

  function resetSelection() {
    setFile(null)
    setFiles([])
    setPreview(null)
    setMapping(null)
    setResult(null)
    setError('')
  }

  function takeFiles(nextFiles: File[]) {
    const nextFile = nextFiles.find(isSpreadsheet) ?? nextFiles[0]
    if (!nextFile) return
    if (!isSpreadsheet(nextFile)) {
      setFile(null)
      setPreview(null)
      setMapping(null)
      setResult(null)
      setError('Нужен файл CSV или Excel')
      setFiles([
        {
          id: fileId(nextFile),
          file: nextFile,
          progress: 0,
          status: 'error',
          error: 'Нужен файл CSV или Excel',
        },
      ])
      return
    }
    if (nextFile.size > MAX_FILE_SIZE) {
      setFile(null)
      setPreview(null)
      setMapping(null)
      setResult(null)
      setError('Файл больше 50 МБ')
      setFiles([
        {
          id: fileId(nextFile),
          file: nextFile,
          progress: 0,
          status: 'error',
          error: 'Файл больше 50 МБ',
        },
      ])
      return
    }

    setFile(nextFile)
    setResult(null)
    setError('')
    setPreview(null)
    setMapping(null)
    setFiles([{ id: fileId(nextFile), file: nextFile, progress: 12, status: 'uploading' }])
    previewMutation.mutate(nextFile)
  }

  function startImport() {
    setFiles((current) =>
      current.map((item) => ({ ...item, progress: 12, status: 'uploading', error: undefined })),
    )
    uploadMutation.mutate()
  }

  return (
    <section className="page" style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <PageHeader
        description="Поддерживаются CSV и Excel XLSX. После разбора проверьте сопоставление колонок."
        actions={
          <>
            <a className="btn btn-secondary" href="/contracts-template.csv" download>
              Шаблон CSV
            </a>
            <a className="btn btn-secondary" href="/contracts-template.xlsx" download>
              Шаблон XLSX
            </a>
          </>
        }
      />

      <FileUploadCard
        files={files}
        accept={ACCEPT}
        hint="CSV и Excel XLSX, до 50 МБ."
        disabled={previewMutation.isPending || uploadMutation.isPending}
        onFilesChange={takeFiles}
        onFileRemove={resetSelection}
      />

      {previewMutation.isPending ? <LoadingState variant="card" /> : null}
      {error ? <ErrorState text={error} /> : null}

      {preview && mapping ? (
        <Card>
          <h2>Проверка структуры</h2>
          <p className="hint">
            Формат: {preview.kind.toUpperCase()} · колонки: {preview.headers.join(', ')}
          </p>
          {preview.issues.length > 0 ? (
            <ul>
              {preview.issues.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p>Обязательные колонки найдены, при необходимости поправьте сопоставление.</p>
          )}
          <div className="mapping-grid">
            {mappingFields.map((field) => (
              <label key={field.key} className="field">
                {field.label}
                <Select
                  value={mapping[field.key]}
                  onChange={(event) =>
                    setMapping((current) =>
                      current ? { ...current, [field.key]: Number(event.target.value) } : current,
                    )
                  }
                >
                  <option value={-1}>{field.required ? 'не выбрано' : 'нет колонки'}</option>
                  {preview.headers.map((header, index) => (
                    <option key={`${header}-${index}`} value={index}>
                      {header || `Колонка ${index + 1}`}
                    </option>
                  ))}
                </Select>
              </label>
            ))}
          </div>
          <h3 className="preview-title">Предпросмотр</h3>
          <TableWrap>
            <table className="table-auto">
              <thead>
                <tr>
                  {preview.headers.map((header, index) => (
                    <th key={`${header}-${index}`}>{header || `Колонка ${index + 1}`}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {preview.headers.map((_, cellIndex) => (
                      <td key={cellIndex}>{row[cellIndex] ?? ''}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
            <Button
              type="button"
              onClick={startImport}
              disabled={
                uploadMutation.isPending ||
                mapping.number < 0 ||
                mapping.inn < 0 ||
                mapping.ownerEmail < 0
              }
            >
              {uploadMutation.isPending ? 'Загружаем...' : 'Импортировать'}
            </Button>
          </div>
        </Card>
      ) : null}

      {result ? (
        <Card>
          <h2>Отчёт об импорте</h2>
          <p>Файл: {result.filename}</p>
          <p>Загружено: {result.rowsOk}</p>
          <p>С ошибками: {result.rowsError}</p>
          {result.errors.length > 0 ? (
            <ul>
              {result.errors.map((item) => (
                <li key={`${item.row}-${item.message}`}>
                  Строка {item.row}: {item.message}
                </li>
              ))}
            </ul>
          ) : (
            <p>Все строки обработаны.</p>
          )}
        </Card>
      ) : null}
    </section>
  )
}

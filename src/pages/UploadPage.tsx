import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type DragEvent } from 'react'
import { previewUpload, uploadContracts } from '../api/client'
import type { ColumnMapping, UploadPreview, UploadResult } from '../api/types'
import { ErrorState } from '../components/UiState'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { TableWrap } from '../components/TableWrap'
import { useToast } from '../notifications/toast-context'

const mappingFields: Array<{ key: keyof ColumnMapping; label: string; required?: boolean }> = [
  { key: 'number', label: 'Номер договора', required: true },
  { key: 'inn', label: 'ИНН', required: true },
  { key: 'ownerEmail', label: 'Email ответственного', required: true },
  { key: 'name', label: 'Наименование' },
  { key: 'title', label: 'Предмет договора' },
]

export function UploadPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<UploadPreview | null>(null)
  const [mapping, setMapping] = useState<ColumnMapping | null>(null)
  const [result, setResult] = useState<UploadResult | null>(null)
  const [error, setError] = useState('')
  const [over, setOver] = useState(false)

  const previewMutation = useMutation({
    mutationFn: previewUpload,
    onSuccess: (data) => {
      setPreview(data)
      setMapping(data.suggestedMapping)
      setError('')
      setResult(null)
    },
    onError: (err) => {
      setPreview(null)
      setMapping(null)
      setError(err instanceof Error ? err.message : 'Не удалось прочитать файл')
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
      toast.push(
        data.rowsError > 0 ? 'Загрузка завершена с ошибками' : 'Перечень загружен',
        data.rowsError > 0 ? 'error' : 'success',
      )
      await queryClient.invalidateQueries({ queryKey: ['contracts'] })
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
    onError: (err) => {
      setResult(null)
      setError(err instanceof Error ? err.message : 'Ошибка загрузки')
    },
  })

  function takeFile(nextFile: File | null) {
    setFile(nextFile)
    setResult(null)
    if (nextFile) previewMutation.mutate(nextFile)
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setOver(false)
    takeFile(event.dataTransfer.files[0] ?? null)
  }

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>Загрузка перечня договоров</h1>
          <p>Поддерживаются CSV и Excel XLSX. После разбора проверьте сопоставление колонок.</p>
        </div>
        <div className="dialog-actions">
          <a className="btn btn-secondary" href="/contracts-template.csv" download>
            Шаблон CSV
          </a>
          <a className="btn btn-secondary" href="/contracts-template.xlsx" download>
            Шаблон XLSX
          </a>
        </div>
      </div>

      <Card>
        <div
          className={over ? 'dropzone over' : 'dropzone'}
          onDragOver={(event) => {
            event.preventDefault()
            setOver(true)
          }}
          onDragLeave={() => setOver(false)}
          onDrop={onDrop}
        >
          <p>Перетащите CSV или XLSX либо выберите файл</p>
          <input
            ref={fileInputRef}
            className="file-input"
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={(event) => takeFile(event.target.files?.[0] ?? null)}
          />
          <Button type="button" variant="secondary" onClick={() => fileInputRef.current?.click()}>
            Выбрать файл
          </Button>
          <p className="hint">Выбран файл: {file?.name ?? 'нет'}</p>
        </div>
      </Card>

      {previewMutation.isPending ? <p className="state">Читаем файл...</p> : null}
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
          <div className="toolbar">
            {mappingFields.map((field) => (
              <label key={field.key} className="field">
                {field.label}
                <select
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
                </select>
              </label>
            ))}
          </div>
          <h3>Предпросмотр</h3>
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
          <Button
            type="button"
            onClick={() => uploadMutation.mutate()}
            disabled={
              uploadMutation.isPending ||
              mapping.number < 0 ||
              mapping.inn < 0 ||
              mapping.ownerEmail < 0
            }
          >
            {uploadMutation.isPending ? 'Загружаем...' : 'Импортировать'}
          </Button>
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

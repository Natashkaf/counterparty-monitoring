import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type DragEvent, type FormEvent } from 'react'
import { uploadContracts } from '../api/client'
import type { UploadResult } from '../api/types'
import { ErrorState } from '../components/UiState'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'

export function UploadPage() {
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<UploadResult | null>(null)
  const [error, setError] = useState('')

  const uploadMutation = useMutation({
    mutationFn: uploadContracts,
    onSuccess: async (data) => {
      setResult(data)
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['contracts'] })
    },
    onError: (err) => {
      setResult(null)
      setError(err instanceof Error ? err.message : 'Ошибка загрузки')
    },
  })

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    const nextFile = event.dataTransfer.files[0]
    if (nextFile) setFile(nextFile)
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!file) {
      setError('Выберите файл')
      return
    }
    uploadMutation.mutate(file)
  }

  return (
    <section>
      <h1>Загрузка перечня договоров</h1>
      <p>
        Шаблон:{' '}
        <a href="/contracts-template.csv" download>
          contracts-template.csv
        </a>
      </p>

      <Card>
        <form onSubmit={onSubmit}>
          <div
            className="dropzone"
            onDragOver={(event) => event.preventDefault()}
            onDrop={onDrop}
          >
            <p>Перетащите CSV/Excel или выберите файл</p>
            <input
              ref={fileInputRef}
              className="file-input"
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
            <Button
              type="button"
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              Выбрать файл
            </Button>
          </div>
          <p>Выбран файл: {file?.name ?? 'нет'}</p>
          <Button type="submit" disabled={uploadMutation.isPending}>
            {uploadMutation.isPending ? 'Загружаем...' : 'Загрузить'}
          </Button>
        </form>
      </Card>

      {error ? <ErrorState text={error} /> : null}

      {result ? (
        <Card>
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
          ) : null}
        </Card>
      ) : null}
    </section>
  )
}

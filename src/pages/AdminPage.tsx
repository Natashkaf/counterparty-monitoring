import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { getSyncJobs, getUploads, runSync } from '../api/client'
import { formatDateTime } from '../api/format'
import { TableWrap } from '../components/TableWrap'
import { EmptyState, ErrorState, LoadingState } from '../components/UiState'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'

export function AdminPage() {
  const queryClient = useQueryClient()
  const [confirmSync, setConfirmSync] = useState(false)
  const uploadsQuery = useQuery({ queryKey: ['uploads'], queryFn: getUploads })
  const jobsQuery = useQuery({ queryKey: ['sync-jobs'], queryFn: getSyncJobs })
  const syncMutation = useMutation({
    mutationFn: runSync,
    onSuccess: async () => {
      setConfirmSync(false)
      await queryClient.invalidateQueries({ queryKey: ['sync-jobs'] })
      await queryClient.invalidateQueries({ queryKey: ['contracts'] })
    },
  })

  return (
    <section>
      <div className="page-head">
        <h1>Обзор администратора</h1>
        <Button
          type="button"
          onClick={() => setConfirmSync(true)}
          disabled={syncMutation.isPending}
        >
          {syncMutation.isPending ? 'Сверка...' : 'Запустить сверку'}
        </Button>
      </div>

      {syncMutation.isError ? <ErrorState text="Сверка не выполнена" /> : null}
      {syncMutation.data ? (
        <Card>
          Последний ручной запуск: проверено {syncMutation.data.checked}, ошибок{' '}
          {syncMutation.data.failed}
        </Card>
      ) : null}

      <h2>Загрузки</h2>
      {uploadsQuery.isLoading ? <LoadingState /> : null}
      {uploadsQuery.isError ? <ErrorState text="Не удалось загрузить список файлов" /> : null}
      {uploadsQuery.data?.length === 0 ? <EmptyState text="Загрузок пока нет" /> : null}
      {uploadsQuery.data && uploadsQuery.data.length > 0 ? (
        <TableWrap>
          <table>
            <thead>
              <tr>
                <th>Файл</th>
                <th>Кто загрузил</th>
                <th>Когда</th>
                <th>Успешно</th>
                <th>Ошибки</th>
              </tr>
            </thead>
            <tbody>
              {uploadsQuery.data.map((batch) => (
                <tr key={batch.id}>
                  <td data-label="Файл">{batch.filename}</td>
                  <td data-label="Кто загрузил">{batch.uploadedByName}</td>
                  <td data-label="Когда">{formatDateTime(batch.uploadedAt)}</td>
                  <td data-label="Успешно">{batch.rowsOk}</td>
                  <td data-label="Ошибки">{batch.rowsError}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      ) : null}

      <h2>Задания сверки</h2>
      {jobsQuery.isLoading ? <LoadingState /> : null}
      {jobsQuery.data?.length === 0 ? <EmptyState text="Заданий сверки нет" /> : null}
      {jobsQuery.data && jobsQuery.data.length > 0 ? (
        <TableWrap>
          <table>
            <thead>
              <tr>
                <th>Старт</th>
                <th>Финиш</th>
                <th>Статус</th>
                <th>Проверено</th>
                <th>Изменено</th>
                <th>Ошибки</th>
              </tr>
            </thead>
            <tbody>
              {jobsQuery.data.map((job) => (
                <tr key={job.id}>
                  <td data-label="Старт">{formatDateTime(job.startedAt)}</td>
                  <td data-label="Финиш">{formatDateTime(job.finishedAt)}</td>
                  <td data-label="Статус">{job.status}</td>
                  <td data-label="Проверено">{job.checked}</td>
                  <td data-label="Изменено">{job.changed}</td>
                  <td data-label="Ошибки">{job.failed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      ) : null}

      <ConfirmDialog
        open={confirmSync}
        title="Запустить сверку?"
        text="Будет выполнена ручная сверка реквизитов по загруженному перечню."
        confirmLabel="Запустить"
        onCancel={() => setConfirmSync(false)}
        onConfirm={() => syncMutation.mutate()}
      />
    </section>
  )
}

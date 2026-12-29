import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import {
  assignContractOwner,
  getAdminUsers,
  getContracts,
  getSyncJobs,
  getSystemErrors,
  getUploads,
  resolveSystemError,
  runSync,
  setUserActive,
  updateUserRole,
} from '../api/client'
import { formatDateTime } from '../api/format'
import { jobStatusLabel, roleLabel } from '../api/labels'
import type { ContractRow, Role } from '../api/types'
import { TableWrap } from '../components/TableWrap'
import { EmptyState, ErrorState, LoadingState } from '../components/UiState'
import { PageHeader } from '../components/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Pagination } from '../components/ui/Pagination'
import { Select } from '../components/ui/Select'
import { useClientPagination } from '../hooks/useClientPagination'
import { useToast } from '../notifications/toast-context'

export function AdminPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [confirmSync, setConfirmSync] = useState(false)
  const usersQuery = useQuery({ queryKey: ['admin-users'], queryFn: getAdminUsers })
  const uploadsQuery = useQuery({ queryKey: ['uploads'], queryFn: getUploads })
  const jobsQuery = useQuery({ queryKey: ['sync-jobs'], queryFn: getSyncJobs })
  const errorsQuery = useQuery({ queryKey: ['system-errors'], queryFn: getSystemErrors })
  const contractsQuery = useQuery({
    queryKey: ['admin-contracts'],
    queryFn: async () => (await getContracts({ page: 1, pageSize: 100 })) as { items: ContractRow[] },
  })
  const contractRows = useMemo(() => contractsQuery.data?.items ?? [], [contractsQuery.data?.items])
  const contractsPager = useClientPagination(contractRows)

  const syncMutation = useMutation({
    mutationFn: runSync,
    onSuccess: async (job) => {
      setConfirmSync(false)
      toast.push(`Сверка завершена: изменений ${job.changed}, ошибок ${job.failed}`, 'success')
      await queryClient.invalidateQueries()
    },
    onError: (err) => toast.push(err instanceof Error ? err.message : 'Сверка не выполнена', 'error'),
  })

  async function refreshAdmin() {
    await queryClient.invalidateQueries()
  }

  return (
    <section className="page">
      <PageHeader
        description="Пользователи, доступы, загрузки, сверка и системные ошибки."
        actions={
          <Button type="button" onClick={() => setConfirmSync(true)} disabled={syncMutation.isPending}>
            {syncMutation.isPending ? 'Сверка...' : 'Запустить сверку'}
          </Button>
        }
      />

      {syncMutation.data ? (
        <Card>
          Последний ручной запуск: проверено {syncMutation.data.checked}, изменений{' '}
          {syncMutation.data.changed}, ошибок {syncMutation.data.failed}
        </Card>
      ) : null}

      <Card>
        <h2>Пользователи и роли</h2>
        {usersQuery.isLoading ? <LoadingState /> : null}
        {usersQuery.data ? (
          <TableWrap>
            <table>
              <thead>
                <tr>
                  <th>ФИО</th>
                  <th>Email</th>
                  <th>Роль</th>
                  <th>Доступ</th>
                </tr>
              </thead>
              <tbody>
                {usersQuery.data.map((item) => (
                  <tr key={item.id}>
                    <td>{item.fullName}</td>
                    <td>{item.email}</td>
                    <td>
                      <Select
                        value={item.role}
                        onChange={async (event) => {
                          try {
                            await updateUserRole(item.id, event.target.value as Role)
                            toast.push('Роль обновлена', 'success')
                            await refreshAdmin()
                          } catch (err) {
                            toast.push(err instanceof Error ? err.message : 'Не удалось сменить роль', 'error')
                          }
                        }}
                      >
                        <option value="employee">{roleLabel.employee}</option>
                        <option value="admin">{roleLabel.admin}</option>
                      </Select>
                    </td>
                    <td>
                      <Button
                        type="button"
                        variant={item.active ? 'secondary' : 'primary'}
                        onClick={async () => {
                          try {
                            await setUserActive(item.id, !item.active)
                            toast.push(item.active ? 'Доступ отключён' : 'Доступ включён', 'success')
                            await refreshAdmin()
                          } catch (err) {
                            toast.push(err instanceof Error ? err.message : 'Не удалось изменить доступ', 'error')
                          }
                        }}
                      >
                        {item.active ? 'Отключить' : 'Включить'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        ) : null}
      </Card>

      <Card>
        <h2>Назначение ответственных</h2>
        {contractsQuery.data ? (
          <>
            <TableWrap>
              <table>
                <thead>
                  <tr>
                    <th>Договор</th>
                    <th>Контрагент</th>
                    <th>Ответственный</th>
                  </tr>
                </thead>
                <tbody>
                  {contractsPager.pagedItems.map((row) => (
                    <tr key={row.id}>
                      <td>{row.number}</td>
                      <td>{row.counterparty.name}</td>
                      <td>
                        <Select
                          value={row.ownerUserId}
                          onChange={async (event) => {
                            try {
                              await assignContractOwner(row.id, event.target.value)
                              toast.push('Ответственный назначен', 'success')
                              await refreshAdmin()
                            } catch (err) {
                              toast.push(
                                err instanceof Error ? err.message : 'Не удалось назначить ответственного',
                                'error',
                              )
                            }
                          }}
                        >
                          {usersQuery.data
                            ?.filter((item) => item.active)
                            .map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.fullName}
                              </option>
                            ))}
                        </Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            <Pagination
              page={contractsPager.page}
              pageSize={contractsPager.pageSize}
              total={contractsPager.total}
              onPage={contractsPager.setPage}
              onPageSize={contractsPager.setPageSize}
            />
          </>
        ) : null}
      </Card>

      <Card>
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
                    <td>{batch.filename}</td>
                    <td>{batch.uploadedByName}</td>
                    <td className="nowrap">{formatDateTime(batch.uploadedAt)}</td>
                    <td>{batch.rowsOk}</td>
                    <td>{batch.rowsError}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        ) : null}
      </Card>

      <Card>
        <h2>Задания сверки</h2>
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
                    <td className="nowrap">{formatDateTime(job.startedAt)}</td>
                    <td className="nowrap">{formatDateTime(job.finishedAt)}</td>
                    <td>{jobStatusLabel[job.status]}</td>
                    <td>{job.checked}</td>
                    <td>{job.changed}</td>
                    <td>{job.failed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        ) : null}
      </Card>

      <Card>
        <h2>Системные ошибки</h2>
        {errorsQuery.data?.length === 0 ? <EmptyState text="Ошибок нет" /> : null}
        {errorsQuery.data && errorsQuery.data.length > 0 ? (
          <TableWrap>
            <table className="errors-table">
              <colgroup>
                <col className="col-source" />
                <col />
                <col className="col-date" />
                <col className="col-status" />
                <col className="col-action" />
              </colgroup>
              <thead>
                <tr>
                  <th>Источник</th>
                  <th>Сообщение</th>
                  <th>Когда</th>
                  <th>Статус</th>
                  <th>Действие</th>
                </tr>
              </thead>
              <tbody>
                {errorsQuery.data.map((item) => (
                  <tr key={item.id}>
                    <td className="nowrap">{item.source}</td>
                    <td>
                      <div className="cell-clip" title={item.message}>
                        {item.message}
                      </div>
                    </td>
                    <td className="nowrap">{formatDateTime(item.at)}</td>
                    <td>{item.resolved ? 'закрыта' : 'открыта'}</td>
                    <td>
                      {!item.resolved ? (
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={async () => {
                            await resolveSystemError(item.id)
                            toast.push('Ошибка отмечена как разобранная', 'success')
                            await errorsQuery.refetch()
                          }}
                        >
                          Отметить разобранной
                        </Button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        ) : null}
      </Card>

      <ConfirmDialog
        open={confirmSync}
        title="Запустить сверку?"
        text="Будет выполнено сравнение текущих реквизитов с демо-снимком ЕГРЮЛ. Нейросеть для выявления изменений не используется."
        confirmLabel="Запустить"
        onCancel={() => setConfirmSync(false)}
        onConfirm={() => syncMutation.mutate()}
      />
    </section>
  )
}

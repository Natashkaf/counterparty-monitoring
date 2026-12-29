import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { getContracts, getUsersDirectory } from '../api/client'
import { formatDateTime, freshnessLabel } from '../api/format'
import { syncStatusLabel } from '../api/labels'
import type { ContractQuery, PagedResult, SyncStatus } from '../api/types'
import { TableWrap } from '../components/TableWrap'
import { EmptyState, ErrorState, LoadingState } from '../components/UiState'
import { PageHeader } from '../components/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Pagination } from '../components/ui/Pagination'
import { Select } from '../components/ui/Select'
import { useAuth } from '../auth/useAuth'

function statusTone(status: string) {
  if (status === 'liquidated' || status === 'error') return 'critical' as const
  if (status === 'changed') return 'high' as const
  return 'ok' as const
}

export function ContractsPage() {
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<SyncStatus | 'all'>('all')
  const [ownerUserId, setOwnerUserId] = useState('all')
  const [sortBy, setSortBy] = useState<NonNullable<ContractQuery['sortBy']>>('number')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const usersQuery = useQuery({ queryKey: ['users-directory'], queryFn: getUsersDirectory })
  const contractsQuery = useQuery({
    queryKey: ['contracts', query, status, ownerUserId, sortBy, sortDir, page, pageSize],
    queryFn: () =>
      getContracts({
        query,
        status,
        ownerUserId,
        sortBy,
        sortDir,
        page,
        pageSize,
      }) as Promise<PagedResult<import('../api/types').ContractRow>>,
  })

  function toggleSort(next: NonNullable<ContractQuery['sortBy']>) {
    if (sortBy === next) {
      setSortDir((current) => (current === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(next)
      setSortDir('asc')
    }
    setPage(1)
  }

  const data = contractsQuery.data

  return (
    <section className="page">
      <PageHeader description="Поиск по компании, ИНН и номеру договора. Свежесть последней сверки видна в таблице." />

      <div className="toolbar">
        <label className="field">
          Поиск
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            placeholder="Д-1001, Сбербанк или ИНН"
          />
        </label>
        <label className="field">
          Статус сверки
          <Select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as SyncStatus | 'all')
              setPage(1)
            }}
          >
            <option value="all">все</option>
            <option value="ok">без изменений</option>
            <option value="changed">есть изменения</option>
            <option value="liquidated">ликвидировано</option>
            <option value="error">ошибка сверки</option>
          </Select>
        </label>
        <label className="field">
          Ответственный
          <Select
            value={ownerUserId}
            onChange={(event) => {
              setOwnerUserId(event.target.value)
              setPage(1)
            }}
            disabled={user?.role !== 'admin'}
          >
            <option value="all">все доступные</option>
            {usersQuery.data?.map((item) => (
              <option key={item.id} value={item.id}>
                {item.fullName}
              </option>
            ))}
          </Select>
        </label>
        <label className="field">
          Сортировка
          <Select
            value={`${sortBy}:${sortDir}`}
            onChange={(event) => {
              const [nextSort, nextDir] = event.target.value.split(':') as [
                NonNullable<ContractQuery['sortBy']>,
                'asc' | 'desc',
              ]
              setSortBy(nextSort)
              setSortDir(nextDir)
              setPage(1)
            }}
          >
            <option value="number:asc">номер ↑</option>
            <option value="number:desc">номер ↓</option>
            <option value="name:asc">контрагент А-Я</option>
            <option value="lastSyncAt:desc">сначала свежие сверки</option>
            <option value="status:asc">статус</option>
          </Select>
        </label>
      </div>

      {contractsQuery.isLoading ? <LoadingState /> : null}
      {contractsQuery.isError ? <ErrorState text="Не удалось загрузить договоры" /> : null}
      {data?.items.length === 0 ? <EmptyState text="Договоры не найдены" /> : null}

      {data && data.items.length > 0 ? (
        <>
          <TableWrap>
            <table className="contracts-table">
              <colgroup>
                <col className="col-num" />
                <col />
                <col className="col-inn" />
                <col className="col-owner" />
                <col className="col-status" />
                <col className="col-sync" />
              </colgroup>
              <thead>
                <tr>
                  <th>
                    <button type="button" onClick={() => toggleSort('number')}>
                      Номер
                    </button>
                  </th>
                  <th>
                    <button type="button" onClick={() => toggleSort('name')}>
                      Контрагент
                    </button>
                  </th>
                  <th>ИНН</th>
                  <th>Ответственный</th>
                  <th>
                    <button type="button" onClick={() => toggleSort('status')}>
                      Статус
                    </button>
                  </th>
                  <th>
                    <button type="button" onClick={() => toggleSort('lastSyncAt')}>
                      Последняя сверка
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((row) => (
                  <tr key={row.id}>
                    <td className="nowrap">{row.number}</td>
                    <td>
                      <Link
                        className="cell-ellipsis"
                        title={row.counterparty.name}
                        to={`/counterparties/${row.counterparty.id}`}
                      >
                        {row.counterparty.name}
                      </Link>
                      <div className="hint cell-ellipsis" title={row.title}>
                        {row.title}
                      </div>
                    </td>
                    <td className="nowrap">{row.counterparty.inn}</td>
                    <td className="nowrap" title={row.ownerName}>
                      {row.ownerName}
                    </td>
                    <td>
                      <Badge tone={statusTone(row.counterparty.syncStatus)}>
                        {syncStatusLabel[row.counterparty.syncStatus]}
                      </Badge>
                    </td>
                    <td>
                      {row.counterparty.lastSyncAt ? (
                        <>
                          {freshnessLabel(row.counterparty.lastSyncAt)}
                          <div className="cell-muted">{formatDateTime(row.counterparty.lastSyncAt)}</div>
                        </>
                      ) : (
                        'ошибка сверки'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
          <Pagination
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            onPage={setPage}
            onPageSize={(size) => {
              setPageSize(size)
              setPage(1)
            }}
          />
        </>
      ) : null}
    </section>
  )
}

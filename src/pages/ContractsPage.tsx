import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { getContracts } from '../api/client'
import { formatDateTime } from '../api/format'
import { syncStatusLabel } from '../api/labels'
import { TableWrap } from '../components/TableWrap'
import { EmptyState, ErrorState, LoadingState } from '../components/UiState'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'

function statusTone(status: string) {
  if (status === 'liquidated') return 'critical' as const
  if (status === 'changed') return 'high' as const
  if (status === 'error') return 'critical' as const
  return 'ok' as const
}

export function ContractsPage() {
  const [query, setQuery] = useState('')
  const contractsQuery = useQuery({
    queryKey: ['contracts', query],
    queryFn: () => getContracts(query),
  })

  return (
    <section>
      <h1>Мои договоры</h1>
      <Card>
        <label className="search">
          Поиск по номеру, ИНН или названию
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Д-1001 или Сбербанк"
          />
        </label>
      </Card>

      {contractsQuery.isLoading ? <LoadingState /> : null}
      {contractsQuery.isError ? <ErrorState text="Не удалось загрузить договоры" /> : null}
      {contractsQuery.data?.length === 0 ? (
        <EmptyState text="Договоры не найдены" />
      ) : null}

      {contractsQuery.data && contractsQuery.data.length > 0 ? (
        <TableWrap>
          <table>
            <thead>
              <tr>
                <th>Номер</th>
                <th>Контрагент</th>
                <th>ИНН</th>
                <th>Статус</th>
                <th>Последняя сверка</th>
              </tr>
            </thead>
            <tbody>
              {contractsQuery.data.map((row) => (
                <tr key={row.id}>
                  <td data-label="Номер">{row.number}</td>
                  <td data-label="Контрагент">
                    <Link to={`/counterparties/${row.counterparty.id}`}>
                      {row.counterparty.name}
                    </Link>
                  </td>
                  <td data-label="ИНН">{row.counterparty.inn}</td>
                  <td data-label="Статус">
                    <Badge tone={statusTone(row.counterparty.syncStatus)}>
                      {syncStatusLabel[row.counterparty.syncStatus]}
                    </Badge>
                  </td>
                  <td data-label="Последняя сверка">
                    {row.counterparty.lastSyncAt
                      ? formatDateTime(row.counterparty.lastSyncAt)
                      : 'ошибка сверки'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      ) : null}
    </section>
  )
}

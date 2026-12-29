import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Fragment, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { acknowledgeChange, getChanges } from '../api/client'
import { formatDateTime } from '../api/format'
import { severityLabel } from '../api/labels'
import type { ChangeFilters, Severity } from '../api/types'
import { TableWrap } from '../components/TableWrap'
import { EmptyState, ErrorState, LoadingState } from '../components/UiState'
import { PageHeader } from '../components/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { DateField } from '../components/ui/DateField'
import { ExpandableTabs } from '../components/ui/ExpandableTabs'
import { Pagination } from '../components/ui/Pagination'
import { Select } from '../components/ui/Select'
import { CheckCheck, List } from 'lucide-react'
import { useToast } from '../notifications/toast-context'
import { useSettings } from '../settings/useSettings'

export function ChangesPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const { settings } = useSettings()
  const [params] = useSearchParams()
  const highlight = params.get('event')
  const [filters, setFilters] = useState<ChangeFilters>({
    unreadOnly: settings.defaultUnreadOnly,
    severity: 'all',
    from: '',
    to: '',
  })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const changesQuery = useQuery({
    queryKey: ['changes', filters],
    queryFn: () => getChanges(filters),
    placeholderData: keepPreviousData,
  })

  const ackMutation = useMutation({
    mutationFn: acknowledgeChange,
    onSuccess: async () => {
      toast.push('Изменение отмечено как просмотренное', 'success')
      await queryClient.invalidateQueries({ queryKey: ['changes'] })
      await queryClient.invalidateQueries({ queryKey: ['unread-count'] })
      await queryClient.invalidateQueries({ queryKey: ['notifications'] })
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
    onError: () => toast.push('Не удалось подтвердить ознакомление', 'error'),
  })

  const events = useMemo(() => {
    const list = changesQuery.data ?? []
    if (!highlight) return list
    return [...list].sort((a, b) => Number(b.id === highlight) - Number(a.id === highlight))
  }, [changesQuery.data, highlight])
  const pagedEvents = events.slice((page - 1) * pageSize, page * pageSize)

  return (
    <section className="page">
      <PageHeader
        description="Хронология сверки реквизитов. Сравнение выполняется по структурированным полям."
        actions={
          <Link className="btn btn-secondary" to="/reports/liquidated">
            Ликвидации за месяц
          </Link>
        }
      />

      <div className="toolbar">
        <div className="field toolbar-tabs">
          Показ
          <ExpandableTabs
            ariaLabel="Фильтр прочтения"
            value={filters.unreadOnly ? 'unread' : 'all'}
            onChange={(value) => {
              setFilters((current) => ({ ...current, unreadOnly: value === 'unread' }))
              setPage(1)
            }}
            tabs={[
              { id: 'all', label: 'Все', icon: List },
              { id: 'unread', label: 'Непрочитанные', icon: CheckCheck },
            ]}
          />
        </div>
        <label className="field">
          Критичность
          <Select
            value={filters.severity}
            onChange={(event) => {
              setFilters((current) => ({
                ...current,
                severity: event.target.value as Severity | 'all',
              }))
              setPage(1)
            }}
          >
            <option value="all">все</option>
            <option value="critical">критично</option>
            <option value="high">высокий</option>
            <option value="low">низкий</option>
          </Select>
        </label>
        <DateField
          label="С"
          value={filters.from}
          onChange={(from) => {
            setFilters((current) => ({ ...current, from }))
            setPage(1)
          }}
        />
        <DateField
          label="По"
          value={filters.to}
          onChange={(to) => {
            setFilters((current) => ({ ...current, to }))
            setPage(1)
          }}
        />
      </div>

      {changesQuery.isPending ? <LoadingState /> : null}
      {changesQuery.isError ? <ErrorState text="Не удалось загрузить ленту изменений" /> : null}
      {events.length === 0 && !changesQuery.isPending && !changesQuery.isPlaceholderData ? (
        <EmptyState text="По выбранным фильтрам изменений нет" />
      ) : null}

      {events.length > 0 ? (
        <TableWrap>
          <table className="changes-table">
            <colgroup>
              <col className="col-date" />
              <col className="col-contract" />
              <col className="col-party" />
              <col className="col-field" />
              <col />
              <col />
              <col className="col-sev" />
              <col className="col-action" />
            </colgroup>
            <thead>
              <tr>
                <th>Дата</th>
                <th>Договор</th>
                <th>Контрагент</th>
                <th>Поле</th>
                <th>Было</th>
                <th>Стало</th>
                <th>Критичность</th>
                <th>Действие</th>
              </tr>
            </thead>
            <tbody>
              {pagedEvents.map((event) => (
                <Fragment key={event.id}>
                  <tr
                    id={`event-${event.id}`}
                    className={`${event.acknowledged ? '' : 'unread'} ${highlight === event.id ? 'highlight' : ''}`.trim()}
                  >
                    <td className="nowrap">
                      {formatDateTime(event.detectedAt)}
                      <div className="cell-muted">{event.acknowledged ? 'ознакомлен' : 'непрочитано'}</div>
                    </td>
                    <td>
                      {event.contractNumber}
                      <div className="cell-muted cell-clip" title={event.contractTitle}>
                        {event.contractTitle}
                      </div>
                    </td>
                    <td>
                      <Link
                        className="cell-ellipsis"
                        title={event.counterpartyName}
                        to={`/counterparties/${event.counterpartyId}`}
                      >
                        {event.counterpartyName}
                      </Link>
                      <div className="cell-muted">ИНН {event.counterpartyInn}</div>
                    </td>
                    <td>{event.fieldLabel}</td>
                    <td>
                      <div className="cell-clip" title={event.oldValue}>
                        {event.oldValue}
                      </div>
                    </td>
                    <td>
                      <div className="cell-clip" title={event.newValue}>
                        {event.newValue}
                      </div>
                    </td>
                    <td>
                      <Badge tone={event.severity}>{severityLabel[event.severity]}</Badge>
                    </td>
                    <td>
                      {!event.acknowledged ? (
                        <Button
                          type="button"
                          onClick={() => ackMutation.mutate(event.id)}
                          disabled={ackMutation.isPending}
                        >
                          Ознакомлен
                        </Button>
                      ) : (
                        <span className="cell-muted">—</span>
                      )}
                    </td>
                  </tr>
                  <tr className="event-detail">
                    <td colSpan={8}>
                      {event.llmText}
                      {event.llmHint ? <div className="hint">Подсказка: {event.llmHint}</div> : null}
                    </td>
                  </tr>
                </Fragment>
              ))}
            </tbody>
          </table>
        </TableWrap>
      ) : null}

      {events.length > 0 ? (
        <Pagination
          page={page}
          pageSize={pageSize}
          total={events.length}
          onPage={setPage}
          onPageSize={(size) => {
            setPageSize(size)
            setPage(1)
          }}
        />
      ) : null}
    </section>
  )
}

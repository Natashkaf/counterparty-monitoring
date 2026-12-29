import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { getAnalytics, getChanges, getSummary } from '../api/client'
import { formatDateTime } from '../api/format'
import { severityLabel, syncStatusLabel } from '../api/labels'
import { TableWrap } from '../components/TableWrap'
import { EmptyState, ErrorState, LoadingState } from '../components/UiState'
import { PageHeader } from '../components/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ExpandableTabs } from '../components/ui/ExpandableTabs'
import { Pagination } from '../components/ui/Pagination'
import { CalendarDays, CalendarRange } from 'lucide-react'
import { useClientPagination } from '../hooks/useClientPagination'

export function ReportsPage() {
  const [period, setPeriod] = useState<'daily' | 'weekly'>('daily')
  const summaryQuery = useQuery({
    queryKey: ['summary', period],
    queryFn: () => getSummary(period),
  })
  const analyticsQuery = useQuery({ queryKey: ['analytics'], queryFn: getAnalytics })
  const changesQuery = useQuery({
    queryKey: ['changes', { unreadOnly: false, severity: 'all', from: '', to: '' }],
    queryFn: () => getChanges({ unreadOnly: false, severity: 'all', from: '', to: '' }),
  })

  const checks = useMemo(() => analyticsQuery.data?.checks ?? [], [analyticsQuery.data?.checks])
  const events = useMemo(() => changesQuery.data ?? [], [changesQuery.data])
  const checksPager = useClientPagination(checks)
  const eventsPager = useClientPagination(events)

  const maxSeverity = Math.max(
    1,
    analyticsQuery.data?.severity.critical ?? 0,
    analyticsQuery.data?.severity.high ?? 0,
    analyticsQuery.data?.severity.low ?? 0,
  )

  return (
    <section className="page">
      <PageHeader
        description="Сводки, распределение событий и история сверок по доступным договорам."
        actions={
          <Button type="button" variant="secondary" onClick={() => summaryQuery.refetch()}>
            Обновить сводку
          </Button>
        }
      />

      <ExpandableTabs
        ariaLabel="Период сводки"
        value={period}
        onChange={setPeriod}
        tabs={[
          { id: 'daily', label: 'За день', icon: CalendarDays },
          { id: 'weekly', label: 'За неделю', icon: CalendarRange },
        ]}
      />

      {summaryQuery.isLoading ? <LoadingState variant="card" /> : null}
      {summaryQuery.isError ? <ErrorState text="Не удалось получить сводку" /> : null}
      {summaryQuery.data ? (
        <Card>
          <h2>{period === 'daily' ? 'Дневная сводка' : 'Недельная сводка'}</h2>
          <p>{summaryQuery.data.summaryText}</p>
          <p className="hint">Сформировано: {formatDateTime(summaryQuery.data.generatedAt)}</p>
        </Card>
      ) : null}

      {analyticsQuery.isLoading ? <LoadingState variant="card" /> : null}
      {analyticsQuery.data ? (
        <div className="grid-2">
          <Card>
            <h2>События по критичности</h2>
            <div className="chart">
              {(['critical', 'high', 'low'] as const).map((key) => (
                <div key={key} className="chart-row">
                  <span>{severityLabel[key]}</span>
                  <div className={`chart-bar ${key}`}>
                    <span
                      style={{
                        width: `${(analyticsQuery.data.severity[key] / maxSeverity) * 100}%`,
                      }}
                    />
                  </div>
                  <strong>{analyticsQuery.data.severity[key]}</strong>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <h2>Сводка по договорам</h2>
            <div className="req-grid">
              <div>
                <span>Договоров</span>
                <strong>{analyticsQuery.data.contractsTotal}</strong>
              </div>
              <div>
                <span>Событий</span>
                <strong>{analyticsQuery.data.changesTotal}</strong>
              </div>
              <div>
                <span>Ознакомлен</span>
                <strong>{analyticsQuery.data.acknowledgedTotal}</strong>
              </div>
              <div>
                <span>Непрочитанных</span>
                <strong>{analyticsQuery.data.unreadTotal}</strong>
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      <Card>
        <h2>История сверок</h2>
        {analyticsQuery.data?.checks.length === 0 ? <EmptyState text="Сверок пока нет" /> : null}
        {analyticsQuery.data && analyticsQuery.data.checks.length > 0 ? (
          <>
            <TableWrap>
              <table>
                <thead>
                  <tr>
                    <th>ИНН</th>
                    <th>Результат</th>
                    <th>Когда</th>
                  </tr>
                </thead>
                <tbody>
                  {checksPager.pagedItems.map((item) => (
                    <tr key={item.id}>
                      <td>{item.inn}</td>
                      <td>{syncStatusLabel[item.result]}</td>
                      <td className="nowrap">{formatDateTime(item.checkedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            <Pagination
              page={checksPager.page}
              pageSize={checksPager.pageSize}
              total={checksPager.total}
              onPage={checksPager.setPage}
              onPageSize={checksPager.setPageSize}
            />
          </>
        ) : null}
      </Card>

      <Card>
        <h2>События сводки</h2>
        {changesQuery.data?.length === 0 ? <EmptyState text="Событий для сводки нет" /> : null}
        {changesQuery.data && changesQuery.data.length > 0 ? (
          <>
            <TableWrap>
              <table className="summary-table">
                <colgroup>
                  <col className="col-contract" />
                  <col className="col-party" />
                  <col className="col-field" />
                  <col />
                  <col />
                </colgroup>
                <thead>
                  <tr>
                    <th>Договор</th>
                    <th>Контрагент</th>
                    <th>Поле</th>
                    <th>Было</th>
                    <th>Стало</th>
                  </tr>
                </thead>
                <tbody>
                  {eventsPager.pagedItems.map((event) => (
                    <tr key={event.id}>
                      <td className="nowrap">{event.contractNumber}</td>
                      <td>
                        <Link
                          className="cell-ellipsis"
                          title={event.counterpartyName}
                          to={`/counterparties/${event.counterpartyId}`}
                        >
                          {event.counterpartyName}
                        </Link>
                      </td>
                      <td className="nowrap">{event.fieldLabel}</td>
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            <Pagination
              page={eventsPager.page}
              pageSize={eventsPager.pageSize}
              total={eventsPager.total}
              onPage={eventsPager.setPage}
              onPageSize={eventsPager.setPageSize}
            />
          </>
        ) : null}
      </Card>
    </section>
  )
}

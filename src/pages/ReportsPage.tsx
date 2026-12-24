import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { getAnalytics, getChanges, getSummary } from '../api/client'
import { formatDateTime } from '../api/format'
import { severityLabel, syncStatusLabel } from '../api/labels'
import { TableWrap } from '../components/TableWrap'
import { EmptyState, ErrorState, LoadingState } from '../components/UiState'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ExpandableTabs } from '../components/ui/ExpandableTabs'
import { CalendarDays, CalendarRange } from 'lucide-react'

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

  const maxSeverity = Math.max(
    1,
    analyticsQuery.data?.severity.critical ?? 0,
    analyticsQuery.data?.severity.high ?? 0,
    analyticsQuery.data?.severity.low ?? 0,
  )

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>Отчёты и аналитика</h1>
          <p>Сводки, распределение событий и история сверок по доступным договорам.</p>
        </div>
        <Button type="button" variant="secondary" onClick={() => summaryQuery.refetch()}>
          Обновить сводку
        </Button>
      </div>

      <ExpandableTabs
        ariaLabel="Период сводки"
        value={period}
        onChange={setPeriod}
        tabs={[
          { id: 'daily', label: 'За день', icon: CalendarDays },
          { id: 'weekly', label: 'За неделю', icon: CalendarRange },
        ]}
      />

      {summaryQuery.isLoading ? <LoadingState /> : null}
      {summaryQuery.isError ? <ErrorState text="Не удалось получить сводку" /> : null}
      {summaryQuery.data ? (
        <Card>
          <h2>{period === 'daily' ? 'Дневная сводка' : 'Недельная сводка'}</h2>
          <p>{summaryQuery.data.summaryText}</p>
          <p className="hint">Сформировано: {formatDateTime(summaryQuery.data.generatedAt)}</p>
        </Card>
      ) : null}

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
                {analyticsQuery.data.checks.map((item) => (
                  <tr key={item.id}>
                    <td>{item.inn}</td>
                    <td>{syncStatusLabel[item.result]}</td>
                    <td className="nowrap">{formatDateTime(item.checkedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        ) : null}
      </Card>

      <h2>События сводки</h2>
      {changesQuery.data?.length === 0 ? <EmptyState text="Событий для сводки нет" /> : null}
      {changesQuery.data && changesQuery.data.length > 0 ? (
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
              {changesQuery.data.map((event) => (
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
      ) : null}
    </section>
  )
}

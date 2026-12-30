import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { completeTask, getDashboard } from '../api/client'
import { formatDate, formatDateTime } from '../api/format'
import { severityLabel } from '../api/labels'
import { TableWrap } from '../components/TableWrap'
import { EmptyState, ErrorState, LoadingState } from '../components/UiState'
import { PageHeader } from '../components/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { HoverParticles } from '../components/ui/HoverParticles'
import { useToast } from '../notifications/toast-context'

export function DashboardPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const dashboardQuery = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard })
  const taskMutation = useMutation({
    mutationFn: completeTask,
    onSuccess: async () => {
      toast.push('Задача закрыта', 'success')
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  if (dashboardQuery.isLoading) return <LoadingState variant="dashboard" />
  if (dashboardQuery.isError || !dashboardQuery.data) {
    return <ErrorState text="Не удалось загрузить дашборд" />
  }

  const data = dashboardQuery.data

  return (
    <section className="page">
      <PageHeader
        description="Быстрая картина по договорам, изменениям и критичным событиям."
        actions={
          <Link className="btn btn-primary" to="/reports/liquidated">
            Ликвидации за месяц
          </Link>
        }
      />

      <HoverParticles className="kpi-grid" targetSelector=".kpi">
        <div className="kpi">
          <span>Договоры</span>
          <strong>{data.contractsTotal}</strong>
        </div>
        <div className="kpi">
          <span>Контрагенты</span>
          <strong>{data.counterpartiesTotal}</strong>
        </div>
        <div className="kpi">
          <span>Изменения</span>
          <strong>{data.changesTotal}</strong>
        </div>
        <div className="kpi critical">
          <span>Критичные события</span>
          <strong>{data.criticalTotal}</strong>
        </div>
        <div className="kpi">
          <span>Ликвидации за месяц</span>
          <strong>{data.liquidatedThisMonth}</strong>
        </div>
      </HoverParticles>

      <Card>
        <div className="row-between">
          <h2>Последние события</h2>
          <Link to="/changes">Вся лента</Link>
        </div>
        {data.latestEvents.length === 0 ? <EmptyState text="Событий пока нет" /> : null}
        {data.latestEvents.length > 0 ? (
          <TableWrap>
            <table className="events-table">
              <colgroup>
                <col className="col-party" />
                <col className="col-field" />
                <col />
                <col />
                <col className="col-sev" />
              </colgroup>
              <thead>
                <tr>
                  <th>Контрагент</th>
                  <th>Поле</th>
                  <th>Было</th>
                  <th>Стало</th>
                  <th>Критичность</th>
                </tr>
              </thead>
              <tbody>
                {data.latestEvents.map((event) => (
                  <tr key={event.id}>
                    <td>
                      <Link
                        className="cell-ellipsis"
                        title={event.counterpartyName}
                        to={`/counterparties/${event.counterpartyId}`}
                      >
                        {event.counterpartyName}
                      </Link>
                      <div className="cell-muted nowrap">
                        {event.contractNumber} · {formatDateTime(event.detectedAt)}
                      </div>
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
                    <td>
                      <Badge tone={event.severity}>{severityLabel[event.severity]}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        ) : null}
      </Card>

      <div className="grid-2">
        <Card>
          <h2>Сводка за день</h2>
          <p>{data.summary.summaryText}</p>
          <p className="hint">Сформировано: {formatDateTime(data.summary.generatedAt)}</p>
          <Link to="/reports">Открыть отчёты</Link>
        </Card>
        <Card>
          <h2>Ближайшие задачи</h2>
          {data.tasks.length === 0 ? <EmptyState text="Открытых задач нет" /> : null}
          <div className="stack">
            {data.tasks.map((task) => (
              <div key={task.id} className="row-between">
                <div>
                  <Link to={task.relatedPath}>{task.title}</Link>
                  <p className="hint">до {formatDate(task.dueAt)}</p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => taskMutation.mutate(task.id)}
                  disabled={taskMutation.isPending}
                >
                  Готово
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  )
}

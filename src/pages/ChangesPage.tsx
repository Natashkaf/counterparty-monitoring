import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { acknowledgeChange, getChanges } from '../api/client'
import { severityLabel } from '../api/labels'
import type { ChangeFilters, Severity } from '../api/types'
import { EmptyState, ErrorState, LoadingState } from '../components/UiState'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { useSettings } from '../settings/useSettings'

export function ChangesPage() {
  const queryClient = useQueryClient()
  const { settings } = useSettings()
  const [filters, setFilters] = useState<ChangeFilters>({
    unreadOnly: settings.defaultUnreadOnly,
    severity: 'all',
    from: '',
    to: '',
  })

  const changesQuery = useQuery({
    queryKey: ['changes', filters],
    queryFn: () => getChanges(filters),
  })

  const ackMutation = useMutation({
    mutationFn: acknowledgeChange,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['changes'] })
      await queryClient.invalidateQueries({ queryKey: ['unread-count'] })
    },
  })

  return (
    <section>
      <div className="page-head">
        <h1>Мои изменения</h1>
        <Link className="button-link" to="/reports/liquidated">
          Показать компании, которые ликвидировались в этом месяце
        </Link>
      </div>

      <Card className="filters">
        <div className="filter-status">
          <p>Показ</p>
          <div className="segmented" role="group" aria-label="Фильтр прочтения">
            <button
              type="button"
              className={!filters.unreadOnly ? 'active' : ''}
              aria-pressed={!filters.unreadOnly}
              onClick={() => setFilters((current) => ({ ...current, unreadOnly: false }))}
            >
              Все
            </button>
            <button
              type="button"
              className={filters.unreadOnly ? 'active' : ''}
              aria-pressed={filters.unreadOnly}
              onClick={() => setFilters((current) => ({ ...current, unreadOnly: true }))}
            >
              Непрочитанные
            </button>
          </div>
        </div>
        <label>
          Критичность
          <select
            value={filters.severity}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                severity: event.target.value as Severity | 'all',
              }))
            }
          >
            <option value="all">все</option>
            <option value="critical">критично</option>
            <option value="high">высокий</option>
            <option value="low">низкий</option>
          </select>
        </label>
        <label>
          С
          <input
            type="date"
            value={filters.from}
            onChange={(event) =>
              setFilters((current) => ({ ...current, from: event.target.value }))
            }
          />
        </label>
        <label>
          По
          <input
            type="date"
            value={filters.to}
            onChange={(event) =>
              setFilters((current) => ({ ...current, to: event.target.value }))
            }
          />
        </label>
      </Card>

      {changesQuery.isLoading ? <LoadingState /> : null}
      {changesQuery.isError ? (
        <ErrorState text="Не удалось загрузить ленту изменений" />
      ) : null}
      {changesQuery.data?.length === 0 ? (
        <EmptyState text="По выбранным фильтрам изменений нет" />
      ) : null}

      <div className="stack">
        {changesQuery.data?.map((event) => (
          <Card key={event.id}>
            <div className="event-meta">
              <p>
                Договор {event.contractNumber} ·{' '}
                <Link to={`/counterparties/${event.counterpartyId}`}>
                  {event.counterpartyName}
                </Link>
              </p>
              <Badge tone={event.severity}>{severityLabel[event.severity]}</Badge>
            </div>
            <p>ИНН {event.counterpartyInn}</p>
            <p>Поле: {event.fieldLabel}</p>
            <p className="diff">
              {event.oldValue} → {event.newValue}
            </p>
            <p>{event.llmText}</p>
            {event.llmHint ? <p>Подсказка: {event.llmHint}</p> : null}
            <p>{event.acknowledged ? 'Ознакомлен' : 'Непрочитано'}</p>
            {!event.acknowledged ? (
              <Button
                type="button"
                onClick={() => ackMutation.mutate(event.id)}
                disabled={ackMutation.isPending}
              >
                Ознакомлен
              </Button>
            ) : null}
          </Card>
        ))}
      </div>
    </section>
  )
}

import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getChanges, getSummary } from '../api/client'
import { formatDateTime } from '../api/format'
import { EmptyState, ErrorState, LoadingState } from '../components/UiState'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'

export function SummariesPage() {
  const [period, setPeriod] = useState<'daily' | 'weekly'>('daily')
  const summaryQuery = useQuery({
    queryKey: ['summary', period],
    queryFn: () => getSummary(period),
  })
  const changesQuery = useQuery({
    queryKey: ['changes', { unreadOnly: false, severity: 'all', from: '', to: '' }],
    queryFn: () =>
      getChanges({ unreadOnly: false, severity: 'all', from: '', to: '' }),
  })

  return (
    <section>
      <h1>Сводки</h1>
      <div className="tabs">
        <Button
          type="button"
          variant={period === 'daily' ? 'primary' : 'secondary'}
          onClick={() => setPeriod('daily')}
        >
          За день
        </Button>
        <Button
          type="button"
          variant={period === 'weekly' ? 'primary' : 'secondary'}
          onClick={() => setPeriod('weekly')}
        >
          За неделю
        </Button>
        <Button type="button" variant="secondary" onClick={() => summaryQuery.refetch()}>
          Обновить сводку
        </Button>
      </div>

      {summaryQuery.isLoading ? <LoadingState /> : null}
      {summaryQuery.isError ? <ErrorState text="Не удалось получить сводку" /> : null}
      {summaryQuery.data ? (
        <Card tone="yellow">
          <p>{summaryQuery.data.summaryText}</p>
          <p className="muted">Сформировано: {formatDateTime(summaryQuery.data.generatedAt)}</p>
        </Card>
      ) : null}

      <h2>События сводки</h2>
      {changesQuery.data?.length === 0 ? (
        <EmptyState text="Событий для сводки нет" />
      ) : null}
      <div className="stack">
        {changesQuery.data?.map((event) => (
          <Card key={event.id}>
            <p>
              {event.contractNumber} · {event.counterpartyName} · {event.fieldLabel}
            </p>
            <p className="diff">
              {event.oldValue} → {event.newValue}
            </p>
          </Card>
        ))}
      </div>
    </section>
  )
}

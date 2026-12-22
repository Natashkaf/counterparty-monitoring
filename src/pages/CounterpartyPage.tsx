import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { getCounterparty } from '../api/client'
import { formatDate, formatDateTime } from '../api/format'
import { isLiquidatedStatus, severityLabel, syncStatusLabel } from '../api/labels'
import { EmptyState, ErrorState, LoadingState } from '../components/UiState'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'

export function CounterpartyPage() {
  const { id = '' } = useParams()
  const cardQuery = useQuery({
    queryKey: ['counterparty', id],
    queryFn: () => getCounterparty(id),
    enabled: Boolean(id),
  })

  if (cardQuery.isLoading) return <LoadingState />
  if (cardQuery.isError || !cardQuery.data) {
    return <ErrorState text="Карточка контрагента недоступна" />
  }

  const { counterparty, contracts, history } = cardQuery.data

  return (
    <section>
      <p>
        <Link to="/contracts">← К договорам</Link>
      </p>
      <h1>{counterparty.name}</h1>
      <Card>
        <p>ИНН: {counterparty.inn}</p>
        <p>ОГРН: {counterparty.ogrn}</p>
        <p>КПП: {counterparty.kpp}</p>
        <p>Адрес: {counterparty.legalAddress}</p>
        <p>Руководитель: {counterparty.director}</p>
        <p>Статус ЕГРЮЛ: {counterparty.status}</p>
        <p>Дата статуса: {formatDate(counterparty.statusDate)}</p>
        <p>Сверка: {syncStatusLabel[counterparty.syncStatus]}</p>
        <p>Источник: сервис ФНС «Предоставление сведений из ЕГРЮЛ/ЕГРИП»</p>
        <p>Договоры: {contracts.map((item) => item.number).join(', ')}</p>
      </Card>

      {isLiquidatedStatus(counterparty.status) && counterparty.llmHint ? (
        <Card tone="pink">
          <h2>Подсказка</h2>
          <p>{counterparty.llmHint}</p>
        </Card>
      ) : null}

      <h2>История изменений</h2>
      {history.length === 0 ? <EmptyState text="Изменений по контрагенту нет" /> : null}
      <div className="stack">
        {history.map((event) => (
          <Card key={event.id}>
            <div className="event-meta">
              <p className="diff">
                {event.fieldLabel}: {event.oldValue} → {event.newValue}
              </p>
              <Badge tone={event.severity}>{severityLabel[event.severity]}</Badge>
            </div>
            <p>{formatDateTime(event.detectedAt)}</p>
            <p>{event.llmText}</p>
          </Card>
        ))}
      </div>
    </section>
  )
}

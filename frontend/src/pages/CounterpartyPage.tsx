import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { getCounterparty } from '../api/client'
import { formatDate, formatDateTime } from '../api/format'
import { isLiquidatedStatus, severityLabel, syncStatusLabel } from '../api/labels'
import { TableWrap } from '../components/TableWrap'
import { EmptyState, ErrorState, LoadingState } from '../components/UiState'
import { PageHeader } from '../components/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { Pagination } from '../components/ui/Pagination'
import { useClientPagination } from '../hooks/useClientPagination'

export function CounterpartyPage() {
  const { id = '' } = useParams()
  const cardQuery = useQuery({
    queryKey: ['counterparty', id],
    queryFn: () => getCounterparty(id),
    enabled: Boolean(id),
  })

  if (cardQuery.isLoading) return <LoadingState variant="page" />
  if (cardQuery.isError || !cardQuery.data) {
    return <ErrorState text="Карточка контрагента недоступна" />
  }

  return <CounterpartyCard data={cardQuery.data} />
}

function CounterpartyCard({
  data,
}: {
  data: Awaited<ReturnType<typeof getCounterparty>>
}) {
  const { counterparty, contracts, history } = data
  const historyPager = useClientPagination(history)

  return (
    <section className="page">
      <PageHeader
        currentLabel={counterparty.name}
        description={`${counterparty.shortName} · ИНН ${counterparty.inn}`}
        actions={
          <Badge tone={isLiquidatedStatus(counterparty.status) ? 'critical' : 'ok'}>
            {counterparty.status}
          </Badge>
        }
      />
      <p>
        <Link to="/contracts">К договорам</Link>
      </p>

      <Card>
        <h2>Реквизиты</h2>
        <div className="req-grid">
          <div>
            <span>Полное наименование</span>
            <strong>{counterparty.name}</strong>
          </div>
          <div>
            <span>Краткое наименование</span>
            <strong>{counterparty.shortName}</strong>
          </div>
          <div>
            <span>ИНН</span>
            <strong>{counterparty.inn}</strong>
          </div>
          <div>
            <span>ОГРН</span>
            <strong>{counterparty.ogrn}</strong>
          </div>
          <div>
            <span>КПП</span>
            <strong>{counterparty.kpp}</strong>
          </div>
          <div>
            <span>Руководитель</span>
            <strong>{counterparty.director}</strong>
          </div>
          <div>
            <span>Юридический адрес</span>
            <strong>{counterparty.legalAddress}</strong>
          </div>
          <div>
            <span>Статус ЕГРЮЛ</span>
            <strong>{counterparty.status}</strong>
          </div>
          <div>
            <span>Дата статуса</span>
            <strong>{formatDate(counterparty.statusDate)}</strong>
          </div>
          <div>
            <span>Последняя сверка</span>
            <strong>
              {counterparty.lastReconciledAt
                ? formatDateTime(counterparty.lastReconciledAt)
                : 'ещё не выполнялась'}
            </strong>
          </div>
          <div>
            <span>Статус сверки</span>
            <strong>{syncStatusLabel[counterparty.syncStatus]}</strong>
          </div>
          <div>
            <span>Источник</span>
            <strong>Демо-контур ЕГРЮЛ, без прямой интеграции с egrul.nalog.ru</strong>
          </div>
        </div>
      </Card>

      <Card>
        <h2>Связанные договоры</h2>
        {contracts.length === 0 ? <EmptyState text="Связанных договоров нет" /> : null}
        {contracts.length > 0 ? (
          <TableWrap>
            <table>
              <thead>
                <tr>
                  <th>Номер</th>
                  <th>Предмет</th>
                  <th>Ответственный</th>
                  <th>Загружен</th>
                </tr>
              </thead>
              <tbody>
                {contracts.map((item) => (
                  <tr key={item.id}>
                    <td>{item.number}</td>
                    <td>{item.title}</td>
                    <td>{item.ownerName}</td>
                    <td>{formatDate(item.uploadedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        ) : null}
      </Card>

      {isLiquidatedStatus(counterparty.status) && counterparty.llmHint ? (
        <Card>
          <h2>Подсказка по дальнейшим действиям</h2>
          <p>{counterparty.llmHint}</p>
        </Card>
      ) : null}

      <Card>
        <h2>История изменений</h2>
        {history.length === 0 ? <EmptyState text="Изменений по контрагенту нет" /> : null}
        {history.length > 0 ? (
          <>
            <TableWrap>
              <table className="history-table">
                <colgroup>
                  <col className="col-date" />
                  <col className="col-contract" />
                  <col className="col-field" />
                  <col />
                  <col />
                  <col className="col-sev" />
                </colgroup>
                <thead>
                  <tr>
                    <th>Дата</th>
                    <th>Договор</th>
                    <th>Поле</th>
                    <th>Было</th>
                    <th>Стало</th>
                    <th>Критичность</th>
                  </tr>
                </thead>
                <tbody>
                  {historyPager.pagedItems.map((event) => (
                    <tr key={event.id}>
                      <td className="nowrap">{formatDateTime(event.detectedAt)}</td>
                      <td className="nowrap">{event.contractNumber}</td>
                      <td>
                        {event.fieldLabel}
                        <div className="cell-muted cell-clip" title={event.llmText}>
                          {event.llmText}
                        </div>
                      </td>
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
            <Pagination
              page={historyPager.page}
              pageSize={historyPager.pageSize}
              total={historyPager.total}
              onPage={historyPager.setPage}
              onPageSize={historyPager.setPageSize}
            />
          </>
        ) : null}
      </Card>
    </section>
  )
}

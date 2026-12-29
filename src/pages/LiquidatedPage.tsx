import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { getLiquidated } from '../api/client'
import { formatDate } from '../api/format'
import { CURRENT_MONTH } from '../api/labels'
import { TableWrap } from '../components/TableWrap'
import { EmptyState, ErrorState, LoadingState } from '../components/UiState'
import { PageHeader } from '../components/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Pagination } from '../components/ui/Pagination'
import { useClientPagination } from '../hooks/useClientPagination'

export function LiquidatedPage() {
  const [requested, setRequested] = useState(false)
  const reportQuery = useQuery({
    queryKey: ['liquidated', CURRENT_MONTH],
    queryFn: () => getLiquidated(CURRENT_MONTH),
    enabled: requested,
  })
  const rows = useMemo(() => reportQuery.data ?? [], [reportQuery.data])
  const pager = useClientPagination(rows)

  return (
    <section className="page">
      <PageHeader
        description="В отчёт входят только организации из загруженного перечня за текущий месяц."
        actions={
          <Button type="button" onClick={() => setRequested(true)}>
            Показать компании, ликвидированные в этом месяце
          </Button>
        }
      />

      <p className="hint">Период: декабрь 2026. Источник статуса — демо-контур ЕГРЮЛ.</p>

      {!requested ? <EmptyState text="Нажмите кнопку, чтобы построить отчёт за текущий месяц" /> : null}
      {reportQuery.isLoading ? <LoadingState /> : null}
      {reportQuery.isError ? <ErrorState text="Не удалось построить отчёт" /> : null}
      {requested && reportQuery.data?.length === 0 ? (
        <EmptyState text="В этом месяце ликвидаций в вашем перечне нет" />
      ) : null}

      {reportQuery.data && reportQuery.data.length > 0 ? (
        <>
          <div className="kpi">
            <span>Найдено компаний</span>
            <strong>{reportQuery.data.length}</strong>
          </div>
          <Card>
            <TableWrap>
              <table className="liquidated-table">
                <colgroup>
                  <col className="col-company" />
                  <col className="col-inn" />
                  <col className="col-contract" />
                  <col className="col-owner" />
                  <col className="col-status" />
                  <col className="col-date" />
                  <col className="col-sev" />
                  <col className="col-action" />
                </colgroup>
                <thead>
                  <tr>
                    <th>Компания</th>
                    <th>ИНН</th>
                    <th>Договор</th>
                    <th>Ответственный</th>
                    <th>Статус</th>
                    <th>Дата прекращения</th>
                    <th>Критичность</th>
                    <th>Действие</th>
                  </tr>
                </thead>
                <tbody>
                  {pager.pagedItems.map((row) => (
                    <tr key={`${row.inn}-${row.contractNumber}`}>
                      <td>
                        <span className="cell-ellipsis" title={row.company}>
                          {row.company}
                        </span>
                      </td>
                      <td className="nowrap">{row.inn}</td>
                      <td className="nowrap">{row.contractNumber}</td>
                      <td className="nowrap">{row.ownerName}</td>
                      <td className="nowrap">{row.status}</td>
                      <td className="nowrap">{formatDate(row.statusDate)}</td>
                      <td>
                        <Badge tone="critical">критично</Badge>
                      </td>
                      <td>
                        <Link to={`/counterparties/${row.counterpartyId}`}>Открыть</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            <Pagination
              page={pager.page}
              pageSize={pager.pageSize}
              total={pager.total}
              onPage={pager.setPage}
              onPageSize={pager.setPageSize}
            />
          </Card>
        </>
      ) : null}
    </section>
  )
}

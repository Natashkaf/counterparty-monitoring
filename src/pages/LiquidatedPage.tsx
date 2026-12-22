import { useQuery } from '@tanstack/react-query'
import { getLiquidated } from '../api/client'
import { formatDate } from '../api/format'
import { TableWrap } from '../components/TableWrap'
import { EmptyState, ErrorState, LoadingState } from '../components/UiState'
import { Card } from '../components/ui/Card'

const CURRENT_MONTH = '2026-12'

export function LiquidatedPage() {
  const reportQuery = useQuery({
    queryKey: ['liquidated', CURRENT_MONTH],
    queryFn: () => getLiquidated(CURRENT_MONTH),
  })

  return (
    <section>
      <h1>Компании, которые ликвидировались в этом месяце</h1>
      <Card tone="pink">
        <p>Период: декабрь 2026. В отчёт входят только компании из загруженного перечня.</p>
      </Card>

      {reportQuery.isLoading ? <LoadingState /> : null}
      {reportQuery.isError ? <ErrorState text="Не удалось построить отчёт" /> : null}
      {reportQuery.data?.length === 0 ? (
        <EmptyState text="В этом месяце ликвидаций в вашем перечне нет" />
      ) : null}

      {reportQuery.data && reportQuery.data.length > 0 ? (
        <TableWrap>
          <table>
            <thead>
              <tr>
                <th>Компания</th>
                <th>ИНН</th>
                <th>Договор</th>
                <th>Ответственный</th>
                <th>Статус</th>
                <th>Дата статуса</th>
              </tr>
            </thead>
            <tbody>
              {reportQuery.data.map((row) => (
                <tr key={`${row.inn}-${row.contractNumber}`}>
                  <td data-label="Компания">{row.company}</td>
                  <td data-label="ИНН">{row.inn}</td>
                  <td data-label="Договор">{row.contractNumber}</td>
                  <td data-label="Ответственный">{row.ownerName}</td>
                  <td data-label="Статус">{row.status}</td>
                  <td data-label="Дата статуса">{formatDate(row.statusDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      ) : null}
    </section>
  )
}

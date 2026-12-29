import { ChevronLeft, ChevronRight } from 'lucide-react'
import { usePagination } from '../../hooks/usePagination'
import { Select } from './Select'

const PAGE_SIZES = [5, 10, 20, 50, 100]

export function Pagination({
  page,
  pageSize,
  total,
  onPage,
  onPageSize,
}: {
  page: number
  pageSize: number
  total: number
  onPage: (page: number) => void
  onPageSize?: (pageSize: number) => void
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize) || 1)
  const currentPage = Math.min(Math.max(1, page), totalPages)
  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage,
    totalPages,
    paginationItemsToDisplay: 5,
  })

  return (
    <div className="pagination">
      <p className="pagination-info" aria-live="polite">
        Страница <span>{currentPage}</span> из <span>{totalPages}</span>
      </p>

      <nav className="pagination-nav" aria-label="Страницы">
        <button
          type="button"
          className="pagination-link"
          aria-label="Предыдущая страница"
          disabled={currentPage <= 1}
          onClick={() => onPage(currentPage - 1)}
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        {showLeftEllipsis ? <span className="pagination-ellipsis">…</span> : null}
        {pages.map((item) => (
          <button
            key={item}
            type="button"
            className={item === currentPage ? 'pagination-link active' : 'pagination-link'}
            aria-current={item === currentPage ? 'page' : undefined}
            onClick={() => onPage(item)}
          >
            {item}
          </button>
        ))}
        {showRightEllipsis ? <span className="pagination-ellipsis">…</span> : null}
        <button
          type="button"
          className="pagination-link"
          aria-label="Следующая страница"
          disabled={currentPage >= totalPages}
          onClick={() => onPage(currentPage + 1)}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </nav>

      <div className="pagination-size">
        {onPageSize ? (
          <Select
            aria-label="Записей на странице"
            value={String(pageSize)}
            onChange={(event) => onPageSize(Number(event.target.value))}
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size} / стр.
              </option>
            ))}
          </Select>
        ) : (
          <span className="muted">{pageSize} / стр.</span>
        )}
      </div>
    </div>
  )
}

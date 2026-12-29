export function usePagination({
  currentPage,
  totalPages,
  paginationItemsToDisplay = 5,
}: {
  currentPage: number
  totalPages: number
  paginationItemsToDisplay?: number
}) {
  const safeTotal = Math.max(1, totalPages)
  const safeCurrent = Math.min(Math.max(1, currentPage), safeTotal)
  const items = Math.max(1, paginationItemsToDisplay)

  if (safeTotal <= items) {
    return {
      pages: Array.from({ length: safeTotal }, (_, index) => index + 1),
      showLeftEllipsis: false,
      showRightEllipsis: false,
    }
  }

  const half = Math.floor(items / 2)
  let start = safeCurrent - half
  let end = safeCurrent + half

  if (start < 1) {
    start = 1
    end = items
  }

  if (end > safeTotal) {
    end = safeTotal
    start = safeTotal - items + 1
  }

  const pages = Array.from({ length: end - start + 1 }, (_, index) => start + index)

  return {
    pages,
    showLeftEllipsis: start > 1,
    showRightEllipsis: end < safeTotal,
  }
}

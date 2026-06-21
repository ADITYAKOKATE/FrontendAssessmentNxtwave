const PAGE_SIZE = 10

export default function Pagination({ currentPage, totalItems, onPageChange }) {
  const totalPages = Math.ceil(totalItems / PAGE_SIZE)
  if (totalPages <= 0) return null

  const from = totalItems === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const to = Math.min(currentPage * PAGE_SIZE, totalItems)

  const pageNumbers = []
  for (let i = 1; i <= totalPages; i++) pageNumbers.push(i)

  return (
    <div className="pagination-wrapper">
      <p className="pagination-info">
        Showing {from}–{to} of {totalItems} entries
      </p>

      {totalPages > 1 && (
        <div className="pagination-controls" role="navigation" aria-label="Pagination">
          <button
            className="btn-page"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            Previous
          </button>

          {pageNumbers.map((n) => (
            <button
              key={n}
              className={`btn-page${n === currentPage ? ' active' : ''}`}
              onClick={() => onPageChange(n)}
              aria-label={`Page ${n}`}
              aria-current={n === currentPage ? 'page' : undefined}
            >
              {n}
            </button>
          ))}

          <button
            className="btn-page"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

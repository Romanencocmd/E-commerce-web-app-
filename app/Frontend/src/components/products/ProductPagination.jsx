import { ChevronLeft, ChevronRight } from "lucide-react";

function getVisiblePages(page, totalPages) {
  const windowSize = 5;
  const startPage = Math.max(1, Math.min(page - 2, totalPages - windowSize + 1));
  const endPage = Math.min(totalPages, startPage + windowSize - 1);

  return Array.from({ length: endPage - startPage + 1 }, (_, index) => startPage + index);
}

export default function ProductPagination({ isLoading, pagination, setPage }) {
  if (!pagination || pagination.totalPages <= 1) {
    return null;
  }

  const visiblePages = getVisiblePages(pagination.page, pagination.totalPages);

  return (
    <nav className="pagination" aria-label="Product pagination">
      <button
        type="button"
        className="pagination-control"
        onClick={() => setPage(pagination.page - 1)}
        disabled={!pagination.hasPrevious || isLoading}
        aria-label="Previous page"
        title="Previous page"
      >
        <ChevronLeft aria-hidden="true" />
      </button>

      <div className="pagination-pages">
        {visiblePages.map((pageNumber) => (
          <button
            type="button"
            className={`pagination-page${pageNumber === pagination.page ? " active" : ""}`}
            onClick={() => setPage(pageNumber)}
            disabled={isLoading}
            aria-current={pageNumber === pagination.page ? "page" : undefined}
            key={pageNumber}
          >
            {pageNumber}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="pagination-control"
        onClick={() => setPage(pagination.page + 1)}
        disabled={!pagination.hasNext || isLoading}
        aria-label="Next page"
        title="Next page"
      >
        <ChevronRight aria-hidden="true" />
      </button>
    </nav>
  );
}

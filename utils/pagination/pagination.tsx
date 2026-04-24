'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  currentPage: number // 0-based index
  pageCount: number
  setCurrentPage: (page: number) => void
  disabled?: boolean
}

export default function Pagination({
  currentPage,
  pageCount,
  setCurrentPage,
  disabled = false,
}: PaginationProps) {
  if (pageCount <= 1) return null

  const getPageNumbers = (): (number | string)[] => {
    const pages: (number | string)[] = []
    const siblingCount = 1 // pages shown on each side of active page

    const startPage = Math.max(1, currentPage - siblingCount)
    const endPage = Math.min(pageCount - 2, currentPage + siblingCount)

    // Always show first page
    pages.push(0)

    // Ellipsis after first page
    if (startPage > 1) {
      pages.push('ellipsis-start')
    }

    // Middle pages
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i)
    }

    // Ellipsis before last page
    if (endPage < pageCount - 2) {
      pages.push('ellipsis-end')
    }

    // Always show last page
    if (pageCount > 1) {
      pages.push(pageCount - 1)
    }

    return pages
  }

  const handlePrevious = () => {
    if (currentPage > 0 && !disabled) {
      setCurrentPage(currentPage - 1)
    }
  }

  const handleNext = () => {
    if (currentPage < pageCount - 1 && !disabled) {
      setCurrentPage(currentPage + 1)
    }
  }

  const handlePageClick = (page: number) => {
    if (!disabled) {
      setCurrentPage(page)
    }
  }

  return (
    <div className="flex items-center justify-between mt-6 px-4 py-3 bg-white border rounded-lg shadow-sm">
      {/* Page Info */}
      <span className="text-sm text-gray-600">
        Page <span className="font-medium">{currentPage + 1}</span> of{' '}
        <span className="font-medium">{pageCount}</span>
      </span>

      {/* Controls */}
      <div className="flex items-center gap-2">
        {/* Previous */}
        <button
          onClick={handlePrevious}
          disabled={currentPage === 0 || disabled}
          className="p-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Page Numbers */}
        {getPageNumbers().map((page, index) => {
          const isEllipsis = typeof page === 'string'
          const isActive = currentPage === page

          return (
            <button
              key={`${page}-${index}`}
              onClick={() => !isEllipsis && handlePageClick(page as number)}
              disabled={disabled || isEllipsis}
              className={`px-3 py-1 min-w-[40px] rounded border transition-colors
                ${
                  isActive
                    ? 'bg-blue-600 border-blue-600 font-semibold text-gray'
                    : isEllipsis
                    ? 'cursor-default border-transparent'
                    : 'hover:bg-gray-100 border-gray-300'
                }
                ${disabled && !isEllipsis ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isEllipsis ? '...' : (page as number) + 1}
            </button>
          )
        })}

        {/* Next */}
        <button
          onClick={handleNext}
          disabled={currentPage === pageCount - 1 || disabled}
          className="p-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

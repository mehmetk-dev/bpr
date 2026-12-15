'use client'

import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const PAGE_SIZE = 10

export function useTablePagination<T>(items: readonly T[], filterKey: string) {
  const [selection, setSelection] = useState({ filterKey, page: 1 })
  const tableRef = useRef<HTMLDivElement>(null)
  const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE))
  const page = selection.filterKey === filterKey ? Math.min(selection.page, pageCount) : 1
  const offset = (page - 1) * PAGE_SIZE

  if (selection.filterKey !== filterKey || selection.page !== page) {
    setSelection({ filterKey, page })
  }

  function changePage(nextPage: number) {
    setSelection({ filterKey, page: nextPage })
    tableRef.current?.scrollIntoView({ block: 'start', inline: 'nearest' })
  }

  return {
    rows: items.slice(offset, offset + PAGE_SIZE),
    offset,
    tableRef,
    controls: { page, pageCount, offset, total: items.length, onPageChange: changePage },
  }
}

type TablePaginationProps = {
  label: string
  page: number
  pageCount: number
  offset: number
  total: number
  onPageChange: (page: number) => void
}

export default function TablePagination({ label, page, pageCount, offset, total, onPageChange }: TablePaginationProps) {
  if (pageCount <= 1) return null

  return (
    <nav className="table-pagination" aria-label={label}>
      <span role="status">{total} kayıttan {offset + 1}–{Math.min(offset + PAGE_SIZE, total)} gösteriliyor</span>
      <div className="table-pagination-controls">
        <button type="button" className="excel-pill-btn" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft size={14} aria-hidden="true" /> Önceki
        </button>
        <label className="table-pagination-page">
          <span>Sayfa</span>
          <select value={page} onChange={(event) => onPageChange(Number(event.target.value))}>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
              <option key={number} value={number}>{number} / {pageCount}</option>
            ))}
          </select>
        </label>
        <button type="button" className="excel-pill-btn" disabled={page === pageCount} onClick={() => onPageChange(page + 1)}>
          Sonraki <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}

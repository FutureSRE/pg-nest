import { useState } from 'react'

export default function usePagination(items = [], pageSize = 10) {
  const [requestedPage, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const page = Math.min(requestedPage, totalPages)
  const start = (page - 1) * pageSize

  return {
    page,
    setPage,
    totalPages,
    pageItems: items.slice(start, start + pageSize),
    rangeStart: items.length ? start + 1 : 0,
    rangeEnd: Math.min(start + pageSize, items.length),
    total: items.length,
  }
}

import { useState } from 'react'
import { LIMIT } from '@/lib/utils'

export function usePagination() {
  const [offset, setOffset] = useState(0)

  const next = (total) => {
    if (offset + LIMIT < total) setOffset(o => o + LIMIT)
  }
  const prev = () => setOffset(o => Math.max(0, o - LIMIT))
  const reset = () => setOffset(0)

  return { offset, next, prev, reset, limit: LIMIT }
}

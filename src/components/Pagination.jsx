import { LIMIT } from '@/lib/utils'

export default function Pagination({ offset, total, onPrev, onNext }) {
  const start = total === 0 ? 0 : offset + 1
  const end   = Math.min(offset + LIMIT, total)
  return (
    <div className="flex items-center gap-3 px-6 py-4 border-t border-border">
      <span className="flex-1 text-xs text-muted">
        {total > 0 ? `${start}–${end} of ${total}` : 'No results'}
      </span>
      <button className="btn btn-ghost btn-sm" onClick={onPrev} disabled={offset === 0}>
        ← Prev
      </button>
      <button className="btn btn-ghost btn-sm" onClick={onNext} disabled={end >= total}>
        Next →
      </button>
    </div>
  )
}

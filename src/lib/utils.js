import { format } from 'date-fns'
import clsx from 'clsx'

export { clsx }

export const fmtDate = (iso) =>
  iso ? format(new Date(iso), 'd MMM yyyy, HH:mm') : '—'

export const fmtKobo = (kobo) => {
  if (typeof kobo !== 'number') return '—'
  return `₦${(kobo / 100).toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export const fmtPoints = (pts) =>
  typeof pts === 'number' ? pts.toLocaleString() + ' pts' : '—'

export const truncateId = (id) => (id ? id.slice(0, 8) + '…' : '—')

export const LIMIT = 20

// Extracts an array from any response envelope shape:
//   { entries: [...] }                  → original flat spec
//   { success, data: { entries: [...] } } → wrapped with named key
//   { success, data: [...] }            → wrapped, data IS the array
export const extractList = (res, key) => {
  if (!res) return []
  const inner = res.data ?? res
  if (Array.isArray(inner)) return inner
  return inner?.[key] ?? []
}

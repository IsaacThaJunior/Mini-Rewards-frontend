import { format } from 'date-fns'
import clsx from 'clsx'

export { clsx }

export const fmtDate = (iso) =>
  iso ? format(new Date(iso), 'd MMM yyyy, HH:mm') : '—'

export const fmtCents = (cents) =>
  typeof cents === 'number' ? `$${(cents / 100).toFixed(2)}` : '—'

export const fmtPoints = (pts) =>
  typeof pts === 'number' ? pts.toLocaleString() + ' pts' : '—'

export const truncateId = (id) => (id ? id.slice(0, 8) + '…' : '—')

export const LIMIT = 20

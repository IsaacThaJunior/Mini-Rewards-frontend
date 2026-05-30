import { useState } from 'react'
import { useQuery } from 'react-query'
import { adminApi } from '@/lib/api'
import { fmtDate } from '@/lib/utils'
import { usePagination } from '@/hooks/usePagination'
import PageHeader from '@/components/PageHeader'
import Pagination from '@/components/Pagination'
import EmptyState from '@/components/EmptyState'

export default function AuditLogs() {
  const [filters, setFilters] = useState({ user_id: '', action: '', from: '', to: '' })
  const [applied, setApplied] = useState({})
  const { offset, next, prev, limit, reset } = usePagination()

  const { data, isLoading } = useQuery(
    ['audit-logs', { ...applied, limit, offset }],
    () => adminApi.auditLogs({
      ...applied,
      limit,
      offset,
      from: applied.from || undefined,
      to:   applied.to   || undefined,
    }),
    { keepPreviousData: true }
  )

  const handleFilter = () => {
    setApplied({ ...filters })
    reset()
  }

  const logs  = data?.logs  ?? []
  const total = data?.total ?? 0

  return (
    <div className="p-10 max-w-6xl">
      <PageHeader title="Audit Logs" subtitle="Full platform action history" />

      <div className="flex flex-wrap gap-3 mb-4">
        <input
          type="text"
          value={filters.user_id}
          onChange={e => setFilters(f => ({ ...f, user_id: e.target.value }))}
          placeholder="User ID…"
          className="w-52"
        />
        <input
          type="text"
          value={filters.action}
          onChange={e => setFilters(f => ({ ...f, action: e.target.value }))}
          placeholder="Action…"
          className="w-44"
        />
        <input
          type="date"
          value={filters.from}
          onChange={e => setFilters(f => ({ ...f, from: e.target.value }))}
          className="w-40"
        />
        <input
          type="date"
          value={filters.to}
          onChange={e => setFilters(f => ({ ...f, to: e.target.value }))}
          className="w-40"
        />
        <button className="btn btn-ghost btn-sm" onClick={handleFilter}>Filter</button>
        <button className="btn btn-ghost btn-sm text-muted" onClick={() => { setFilters({ user_id:'', action:'', from:'', to:'' }); setApplied({}); reset() }}>
          Clear
        </button>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Date</th>
                <th className="table-th">Actor</th>
                <th className="table-th">Action</th>
                <th className="table-th">Entity</th>
                <th className="table-th">IP Address</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={5} className="table-td text-center text-muted italic">Loading…</td></tr>
              ) : logs.length ? logs.map(l => (
                <tr key={l.id} className="table-tr">
                  <td className="table-td">{fmtDate(l.created_at)}</td>
                  <td className="table-td font-mono text-xs">{l.actor_id ? l.actor_id.slice(0,8)+'…' : 'system'}</td>
                  <td className="table-td">
                    <span className="bg-surface2 text-text-secondary border border-border text-xs font-mono px-2 py-0.5 rounded-md">
                      {l.action}
                    </span>
                  </td>
                  <td className="table-td font-mono text-xs">{l.entity_type ?? '—'}</td>
                  <td className="table-td font-mono text-xs">{l.ip_address ?? '—'}</td>
                </tr>
              )) : (
                <tr><td colSpan={5}><EmptyState message="No audit logs" /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination offset={offset} total={total} onPrev={prev} onNext={() => next(total)} />
      </div>
    </div>
  )
}

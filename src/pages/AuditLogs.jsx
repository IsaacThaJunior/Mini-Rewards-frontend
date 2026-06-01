import { useState } from 'react'
import { useQuery } from 'react-query'
import { adminApi } from '@/lib/api'
import { fmtDate } from '@/lib/utils'
import { usePagination } from '@/hooks/usePagination'
import PageHeader from '@/components/PageHeader'
import Pagination from '@/components/Pagination'
import EmptyState from '@/components/EmptyState'
import Modal from '@/components/Modal'

const toISO = (dateStr, endOfDay = false) => {
  if (!dateStr) return undefined
  return endOfDay ? `${dateStr}T23:59:59Z` : `${dateStr}T00:00:00Z`
}

function DetailRow({ label, children }) {
  return (
    <div className="flex gap-3 py-2.5 border-b border-border last:border-0">
      <span className="text-xs text-muted uppercase tracking-wider w-28 flex-shrink-0 pt-0.5">
        {label}
      </span>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  )
}

function UserCell({ id, data, fallback = '—' }) {
  if (!id) return <span className="text-sm text-muted">{fallback}</span>
  const name = data?.data?.name ?? data?.name
  return (
    <div>
      {name
        ? <span className="text-sm text-text-primary font-medium">{name}</span>
        : <span className="text-sm text-muted italic">Unknown user</span>
      }
      <div className="font-mono text-[11px] text-muted mt-0.5 break-all">{id}</div>
    </div>
  )
}

export default function AuditLogs() {
  const [filters, setFilters]  = useState({ user_id: '', action: '', from: '', to: '' })
  const [applied, setApplied]  = useState({})
  const [selected, setSelected] = useState(null)
  const { offset, next, prev, limit, reset } = usePagination()

  const { data, isLoading } = useQuery(
    ['audit-logs', { ...applied, limit, offset }],
    () => adminApi.auditLogs({
      ...applied,
      limit,
      offset,
      from: toISO(applied.from),
      to:   toISO(applied.to, true),
    }),
    { keepPreviousData: true }
  )

  // Fetch actor + affected user when a row is selected
  const { data: actorData } = useQuery(
    ['user-by-id', selected?.actor_id],
    () => adminApi.userById(selected.actor_id),
    { enabled: !!selected?.actor_id, staleTime: Infinity }
  )
  const { data: affectedData } = useQuery(
    ['user-by-id', selected?.user_id],
    () => adminApi.userById(selected.user_id),
    { enabled: !!selected?.user_id, staleTime: Infinity }
  )

  const handleFilter = () => { setApplied({ ...filters }); reset() }
  const handleClear  = () => { setFilters({ user_id:'', action:'', from:'', to:'' }); setApplied({}); reset() }

  const logs  = data?.data  ?? []
  const total = data?.meta?.total ?? 0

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
          placeholder="Action… (e.g. auth.login)"
          className="w-52"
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
        <button className="btn btn-ghost btn-sm text-muted" onClick={handleClear}>Clear</button>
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
                <th className="table-th">User Agent</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} className="table-td text-center text-muted italic">Loading…</td></tr>
              ) : logs.length ? logs.map(l => (
                <tr key={l.id} className="table-tr cursor-pointer" onClick={() => setSelected(l)}>
                  <td className="table-td">{fmtDate(l.created_at)}</td>
                  <td className="table-td font-mono text-xs">
                    {l.actor_id ? l.actor_id.slice(0,8)+'…' : 'system'}
                  </td>
                  <td className="table-td">
                    <span className="bg-surface2 text-text-secondary border border-border text-xs font-mono px-2 py-0.5 rounded-md">
                      {l.action}
                    </span>
                  </td>
                  <td className="table-td font-mono text-xs">{l.entity_type ?? '—'}</td>
                  <td className="table-td font-mono text-xs">{l.ip_address ?? '—'}</td>
                  <td className="table-td text-xs text-muted max-w-[160px] truncate" title={l.user_agent ?? undefined}>
                    {l.user_agent ?? '—'}
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={6}><EmptyState message="No audit logs" /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination offset={offset} total={total} onPrev={prev} onNext={() => next(total)} />
      </div>

      {/* ── Detail modal ──────────────────────────────────────── */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Audit Event" width="w-[560px]">
        {selected && (
          <div>
            {/* Action + timestamp */}
            <div className="flex items-center gap-3 mb-5">
              <span className="bg-surface2 text-text-primary border border-border text-sm font-mono px-3 py-1 rounded-lg">
                {selected.action}
              </span>
              <span className="text-xs text-muted">{fmtDate(selected.created_at)}</span>
            </div>

            <div className="rounded-lg border border-border overflow-hidden mb-5">
              <DetailRow label="Actor">
                {selected.actor_id
                  ? <UserCell id={selected.actor_id} data={actorData} />
                  : <span className="text-sm text-muted">system</span>
                }
              </DetailRow>

              <DetailRow label="Affected user">
                <UserCell id={selected.user_id} data={affectedData} fallback="—" />
              </DetailRow>

              {selected.entity_type && (
                <DetailRow label="Entity type">
                  <span className="text-sm text-text-primary">{selected.entity_type}</span>
                </DetailRow>
              )}

              {selected.entity_id && (
                <DetailRow label="Entity ID">
                  <span className="font-mono text-xs text-text-secondary break-all">{selected.entity_id}</span>
                </DetailRow>
              )}

              {selected.ip_address && (
                <DetailRow label="IP address">
                  <span className="font-mono text-xs text-text-secondary">{selected.ip_address}</span>
                </DetailRow>
              )}

              {selected.user_agent && (
                <DetailRow label="User agent">
                  <span className="text-xs text-text-secondary break-all">{selected.user_agent}</span>
                </DetailRow>
              )}
            </div>

            {/* Metadata */}
            {selected.metadata && Object.keys(selected.metadata).length > 0 && (
              <div>
                <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Metadata</div>
                <pre className="bg-surface2 border border-border rounded-lg p-4 text-xs font-mono text-text-secondary overflow-x-auto whitespace-pre-wrap break-all">
                  {JSON.stringify(selected.metadata, null, 2)}
                </pre>
              </div>
            )}

            <div className="mt-5 pt-4 border-t border-border">
              <button className="btn btn-ghost btn-sm" onClick={() => setSelected(null)}>Close</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

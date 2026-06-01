import { useQuery } from 'react-query'
import { pointsApi } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { fmtDate, fmtPoints, extractList } from '@/lib/utils'
import { usePagination } from '@/hooks/usePagination'
import PageHeader from '@/components/PageHeader'
import Badge from '@/components/Badge'
import Pagination from '@/components/Pagination'
import EmptyState from '@/components/EmptyState'

export default function PointsHistory() {
  const { offset, next, prev, limit } = usePagination()
  const { pointsBalance } = useAuth()

  const { data, isLoading } = useQuery(
    ['points-history', { limit, offset }],
    () => pointsApi.history({ limit, offset }),
    { keepPreviousData: true }
  )

  const entries = extractList(data, 'entries')

  return (
    <div className="p-10 max-w-5xl">
      <PageHeader title="Points History" subtitle="Full ledger of your points activity" />

      <div className="card">
        <div className="card-header">
          <span className="card-title">Ledger</span>
          <span className="font-mono text-accent text-sm">{fmtPoints(pointsBalance)}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Date</th>
                <th className="table-th">Type</th>
                <th className="table-th">Points</th>
                <th className="table-th">Reason</th>
                <th className="table-th">Reference</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={5} className="table-td text-center text-muted italic">Loading…</td></tr>
              ) : entries.length ? entries.map(e => (
                <tr key={e.id} className="table-tr">
                  <td className="table-td">{fmtDate(e.created_at)}</td>
                  <td className="table-td"><Badge variant={e.type} /></td>
                  <td className={`table-td font-mono text-xs ${e.points > 0 ? 'text-success' : 'text-danger'}`}>
                    {e.points > 0 ? '+' : ''}{e.points.toLocaleString()}
                  </td>
                  <td className="table-td">{e.reason}</td>
                  <td className="table-td font-mono text-xs">{e.reference_id ? e.reference_id.slice(0,8)+'…' : '—'}</td>
                </tr>
              )) : (
                <tr><td colSpan={5}><EmptyState message="No points activity yet" /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination offset={offset} total={data?.meta?.total ?? 0} onPrev={prev} onNext={() => next(data?.meta?.total ?? 0)} />
      </div>
    </div>
  )
}

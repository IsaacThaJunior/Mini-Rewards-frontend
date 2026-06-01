import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { adminApi } from '@/lib/api'
import { fmtDate, fmtKobo, extractList } from '@/lib/utils'
import { usePagination } from '@/hooks/usePagination'
import PageHeader from '@/components/PageHeader'
import Badge from '@/components/Badge'
import Pagination from '@/components/Pagination'
import EmptyState from '@/components/EmptyState'

export default function AdminRedemptions() {
  const [status, setStatus] = useState('pending')
  const { offset, next, prev, limit, reset } = usePagination()
  const qc = useQueryClient()

  const { data, isLoading } = useQuery(
    ['admin-redemptions', { status, limit, offset }],
    () => adminApi.redemptions({ status: status || undefined, limit, offset }),
    { keepPreviousData: true }
  )

  const processMutation = useMutation(
    ({ id, newStatus }) => adminApi.processRedeem(id, { status: newStatus }),
    {
      onSuccess: (_, { newStatus }) => {
        toast.success(`Redemption ${newStatus}`)
        qc.invalidateQueries('admin-redemptions')
      },
      onError: () => toast.error('Failed to process redemption'),
    }
  )

  const requests = extractList(data, 'redemptions')
  const total    = data?.meta?.total ?? 0

  return (
    <div className="p-10 max-w-5xl">
      <PageHeader title="Redemptions Queue" subtitle="Review and process pending redemption requests" />

      <div className="flex gap-3 mb-4">
        <select
          value={status}
          onChange={e => { setStatus(e.target.value); reset() }}
          className="w-44"
        >
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
          <option value="">All</option>
        </select>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Date</th>
                <th className="table-th">User ID</th>
                <th className="table-th">Points</th>
                <th className="table-th">Credit</th>
                <th className="table-th">Status</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} className="table-td text-center text-muted italic">Loading…</td></tr>
              ) : requests.length ? requests.map(r => (
                <tr key={r.id} className="table-tr">
                  <td className="table-td">{fmtDate(r.created_at)}</td>
                  <td className="table-td font-mono text-xs">{r.user_id.slice(0, 8)}…</td>
                  <td className="table-td font-mono text-xs">{r.points_used.toLocaleString()}</td>
                  <td className="table-td font-mono text-xs text-success">+{fmtKobo(r.amount_credited)}</td>
                  <td className="table-td"><Badge variant={r.status} /></td>
                  <td className="table-td">
                    {r.status === 'pending' ? (
                      <div className="flex gap-2">
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => processMutation.mutate({ id: r.id, newStatus: 'completed' })}
                          disabled={processMutation.isLoading}
                        >
                          Approve
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => processMutation.mutate({ id: r.id, newStatus: 'failed' })}
                          disabled={processMutation.isLoading}
                        >
                          Reject
                        </button>
                      </div>
                    ) : '—'}
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={6}><EmptyState message="No redemptions in this queue" /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination offset={offset} total={total} onPrev={prev} onNext={() => next(total)} />
      </div>
    </div>
  )
}

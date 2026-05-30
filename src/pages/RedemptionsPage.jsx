import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { redemptionsApi, pointsApi } from '@/lib/api'
import { fmtDate, fmtCents } from '@/lib/utils'
import { usePagination } from '@/hooks/usePagination'
import PageHeader from '@/components/PageHeader'
import Badge from '@/components/Badge'
import Pagination from '@/components/Pagination'
import EmptyState from '@/components/EmptyState'

export default function RedemptionsPage() {
  const [points, setPoints] = useState('')
  const { offset, next, prev, limit } = usePagination()
  const qc = useQueryClient()

  const { data: balance } = useQuery('points-balance', pointsApi.balance)
  const { data, isLoading } = useQuery(
    ['redemptions', { limit, offset }],
    () => redemptionsApi.list({ limit, offset }),
    { keepPreviousData: true }
  )

  const redeemMutation = useMutation(
    (pts) => redemptionsApi.create({ points: pts }),
    {
      onSuccess: () => {
        toast.success('Redemption submitted!')
        setPoints('')
        qc.invalidateQueries('redemptions')
        qc.invalidateQueries('points-balance')
      },
      onError: (err) => toast.error(typeof err === 'string' ? err : 'Redemption failed'),
    }
  )

  const handleRedeem = () => {
    const pts = parseInt(points)
    if (!pts || pts < 1) return toast.error('Enter a valid number of points')
    if (pts > (balance?.balance ?? 0)) return toast.error('Insufficient points')
    redeemMutation.mutate(pts)
  }

  const requests = data?.requests ?? []

  return (
    <div className="p-10 max-w-4xl">
      <PageHeader title="Redemptions" subtitle="Convert points to wallet credit" />

      {/* New redemption */}
      <div className="card mb-6">
        <div className="card-header"><span className="card-title">New Redemption</span></div>
        <div className="card-body">
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1.5">
                Points to Redeem
              </label>
              <input
                type="number"
                value={points}
                onChange={e => setPoints(e.target.value)}
                placeholder="e.g. 500"
                min="1"
                onKeyDown={e => e.key === 'Enter' && handleRedeem()}
              />
            </div>
            <button
              className="btn btn-primary"
              onClick={handleRedeem}
              disabled={redeemMutation.isLoading}
            >
              {redeemMutation.isLoading ? 'Submitting…' : 'Redeem →'}
            </button>
          </div>
          <p className="text-xs text-muted mt-2">
            Available:{' '}
            <span className="font-mono text-accent">
              {balance?.balance?.toLocaleString() ?? '—'} pts
            </span>
          </p>
        </div>
      </div>

      {/* History */}
      <div className="card">
        <div className="card-header"><span className="card-title">Redemption History</span></div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Date</th>
                <th className="table-th">Points Used</th>
                <th className="table-th">Amount Credited</th>
                <th className="table-th">Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={4} className="table-td text-center text-muted italic">Loading…</td></tr>
              ) : requests.length ? requests.map(r => (
                <tr key={r.id} className="table-tr">
                  <td className="table-td">{fmtDate(r.created_at)}</td>
                  <td className="table-td font-mono text-xs">{r.points_used.toLocaleString()}</td>
                  <td className="table-td font-mono text-xs text-success">+{fmtCents(r.amount_credited)}</td>
                  <td className="table-td"><Badge variant={r.status} /></td>
                </tr>
              )) : (
                <tr><td colSpan={4}><EmptyState message="No redemptions yet" /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination offset={offset} total={requests.length + offset + (requests.length === limit ? 1 : 0)} onPrev={prev} onNext={() => next(999999)} />
      </div>
    </div>
  )
}

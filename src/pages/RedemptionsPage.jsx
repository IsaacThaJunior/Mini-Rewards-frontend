import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { redemptionsApi } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { fmtDate, fmtKobo, extractList } from '@/lib/utils'
import { usePagination } from '@/hooks/usePagination'
import PageHeader from '@/components/PageHeader'
import Badge from '@/components/Badge'
import Pagination from '@/components/Pagination'
import EmptyState from '@/components/EmptyState'

export default function RedemptionsPage() {
  const [points, setPoints] = useState('')
  const { offset, next, prev, limit } = usePagination()
  const { pointsBalance, refreshPointsBalance } = useAuth()
  const qc = useQueryClient()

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
        refreshPointsBalance()
      },
      onError: (err) => toast.error(err.message || 'Redemption failed'),
    }
  )

  const MIN_REDEEM = 1_000
  const MAX_REDEEM = 50_000

  const handleRedeem = () => {
    const pts = parseInt(points)
    if (!pts || pts < 1)       return toast.error('Enter a valid number of points')
    if (pts < MIN_REDEEM)      return toast.error(`Minimum redemption is ${MIN_REDEEM.toLocaleString()} points`)
    if (pts > MAX_REDEEM)      return toast.error(`Maximum redemption is ${MAX_REDEEM.toLocaleString()} points`)
    if (pointsBalance !== null && pts > pointsBalance) return toast.error('Insufficient points')
    redeemMutation.mutate(pts)
  }

  const requests = extractList(data, 'requests')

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
                onChange={e => {
                  const raw = e.target.value
                  if (raw === '') { setPoints(''); return }
                  const n = parseInt(raw, 10)
                  if (isNaN(n)) return
                  if (n > MAX_REDEEM) return          // block typing past max
                  setPoints(String(n))
                }}
                placeholder="1,000 – 50,000"
                min={MIN_REDEEM}
                max={MAX_REDEEM}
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
          <p className="text-xs text-muted mt-2 flex items-center gap-3">
            <span>
              Available:{' '}
              <span className="font-mono text-accent">
                {pointsBalance !== null ? pointsBalance.toLocaleString() : '—'} pts
              </span>
            </span>
            <span className="text-border">|</span>
            <span>Min <span className="font-mono text-text-secondary">1,000</span></span>
            <span className="text-border">|</span>
            <span>Max <span className="font-mono text-text-secondary">50,000</span></span>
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
                  <td className="table-td font-mono text-xs text-success">+{fmtKobo(r.amount_credited)}</td>
                  <td className="table-td"><Badge variant={r.status} /></td>
                </tr>
              )) : (
                <tr><td colSpan={4}><EmptyState message="No redemptions yet" /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination offset={offset} total={data?.meta?.total ?? 0} onPrev={prev} onNext={() => next(data?.meta?.total ?? 0)} />
      </div>
    </div>
  )
}

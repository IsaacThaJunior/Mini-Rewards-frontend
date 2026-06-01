import { useEffect } from 'react'
import { useQuery } from 'react-query'
import { useNavigate } from 'react-router-dom'
import { pointsApi } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { fmtDate, fmtKobo, fmtPoints, extractList } from '@/lib/utils'
import PageHeader from '@/components/PageHeader'
import StatCard from '@/components/StatCard'
import Badge from '@/components/Badge'
import EmptyState from '@/components/EmptyState'

export default function Dashboard() {
  const navigate = useNavigate()
  const { pointsBalance, user, refreshWalletBalance } = useAuth()

  useEffect(() => { refreshWalletBalance() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const { data: recentPts } = useQuery(['points-history', { limit: 5, offset: 0 }],
    () => pointsApi.history({ limit: 5, offset: 0 }))

  return (
    <div className="p-10 max-w-5xl">
      <PageHeader title="Dashboard" subtitle="Your rewards at a glance" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard
          label="Points Balance"
          value={fmtPoints(pointsBalance)}
          sub="Available to redeem"
        />
        <StatCard
          label="Wallet Balance"
          value={fmtKobo(user?.wallet_balance)}
          sub="Total credited"
        />
        <StatCard
          label="Quick Redeem"
          value="→ Redeem Points"
          sub="Convert points to wallet credit"
          onClick={() => navigate('/redemptions')}
        />
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Recent Points Activity</span>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/points')}>View all →</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Date</th>
                <th className="table-th">Type</th>
                <th className="table-th">Points</th>
                <th className="table-th">Reason</th>
              </tr>
            </thead>
            <tbody>
              {extractList(recentPts, 'entries').length
                ? extractList(recentPts, 'entries').map(e => (
                <tr key={e.id} className="table-tr">
                  <td className="table-td">{fmtDate(e.created_at)}</td>
                  <td className="table-td"><Badge variant={e.type} /></td>
                  <td className={`table-td font-mono text-xs ${e.points > 0 ? 'text-success' : 'text-danger'}`}>
                    {e.points > 0 ? '+' : ''}{e.points.toLocaleString()}
                  </td>
                  <td className="table-td">{e.reason}</td>
                </tr>
              )) : (
                <tr><td colSpan={4}><EmptyState message="No activity yet" /></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

import { useQuery } from 'react-query'
import { adminApi } from '@/lib/api'
import { fmtCents } from '@/lib/utils'
import PageHeader from '@/components/PageHeader'
import StatCard from '@/components/StatCard'

export default function SystemStats() {
  const { data, isLoading } = useQuery('admin-stats', adminApi.stats)

  return (
    <div className="p-10 max-w-5xl">
      <PageHeader title="System Stats" subtitle="Platform-wide metrics" />

      {isLoading ? (
        <p className="text-muted text-sm">Loading…</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard label="Total Users"          value={data?.data?.total_users?.toLocaleString()} />
          <StatCard label="Points Issued"        value={data?.data?.total_points_issued?.toLocaleString()} />
          <StatCard label="Points Redeemed"      value={data?.data?.total_points_redeemed?.toLocaleString()} />
          <StatCard label="Total Wallet Balance" value={fmtCents(data?.data?.total_wallet_balance)} />
          <StatCard label="Pending Redemptions"  value={data?.data?.pending_redemptions} />
        </div>
      )}
    </div>
  )
}

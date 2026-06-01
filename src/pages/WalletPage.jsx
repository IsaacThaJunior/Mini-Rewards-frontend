import { useEffect } from 'react'
import { useQuery } from 'react-query'
import { walletApi } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { fmtDate, fmtKobo, extractList } from '@/lib/utils'
import { usePagination } from '@/hooks/usePagination'
import PageHeader from '@/components/PageHeader'
import StatCard from '@/components/StatCard'
import Badge from '@/components/Badge'
import Pagination from '@/components/Pagination'
import EmptyState from '@/components/EmptyState'

export default function WalletPage() {
  const { offset, next, prev, limit } = usePagination()
  const { user, refreshWalletBalance } = useAuth()

  useEffect(() => { refreshWalletBalance() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const { data, isLoading } = useQuery(
    ['wallet-history', { limit, offset }],
    () => walletApi.history({ limit, offset }),
    { keepPreviousData: true }
  )

  const txns = extractList(data, 'transactions')

  return (
    <div className="p-10 max-w-5xl">
      <PageHeader title="Wallet" subtitle="Your cash balance and transactions" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <StatCard label="Wallet Balance" value={fmtKobo(user?.wallet_balance)} sub="Available balance" />
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Transaction History</span></div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Date</th>
                <th className="table-th">Type</th>
                <th className="table-th">Amount</th>
                <th className="table-th">Status</th>
                <th className="table-th">Reference</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={5} className="table-td text-center text-muted italic">Loading…</td></tr>
              ) : txns.length ? txns.map(t => (
                <tr key={t.id} className="table-tr">
                  <td className="table-td">{fmtDate(t.created_at)}</td>
                  <td className="table-td"><Badge variant={t.type} /></td>
                  <td className={`table-td font-mono text-xs ${t.type === 'credit' ? 'text-success' : 'text-danger'}`}>
                    {t.type === 'credit' ? '+' : '-'}{fmtKobo(t.amount)}
                  </td>
                  <td className="table-td"><Badge variant={t.status} /></td>
                  <td className="table-td font-mono text-xs">{t.reference}</td>
                </tr>
              )) : (
                <tr><td colSpan={5}><EmptyState message="No transactions yet" /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination offset={offset} total={data?.meta?.total ?? 0} onPrev={prev} onNext={() => next(data?.meta?.total ?? 0)} />
      </div>
    </div>
  )
}

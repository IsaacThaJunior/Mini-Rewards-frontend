import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { adminApi, pointsApi } from '@/lib/api'
import { fmtDate, fmtKobo, fmtPoints, extractList } from '@/lib/utils'
import { usePagination } from '@/hooks/usePagination'
import { useAuth } from '@/context/AuthContext'
import PageHeader from '@/components/PageHeader'
import Badge from '@/components/Badge'
import Pagination from '@/components/Pagination'
import Modal from '@/components/Modal'
import EmptyState from '@/components/EmptyState'

export default function AdminUsers() {
  const [search, setSearch]           = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [detailUser, setDetailUser]   = useState(null)
  const [detailTab, setDetailTab]     = useState('points')
  const [awardOpen, setAwardOpen]     = useState(false)
  const [awardPoints, setAwardPoints]   = useState('')
  const [awardReason, setAwardReason]   = useState('')
  const [awardRefId,  setAwardRefId]    = useState('')
  const [awardUserId, setAwardUserId]   = useState('')
  const { offset, next, prev, limit, reset } = usePagination()
  const { isSuperadmin } = useAuth()
  const qc = useQueryClient()

  const { data, isLoading } = useQuery(
    ['admin-users', { search, limit, offset }],
    () => adminApi.users({ search, limit, offset }),
    { keepPreviousData: true }
  )

  const { data: detailPoints } = useQuery(
    ['admin-user-points', detailUser?.id],
    () => adminApi.userPoints(detailUser.id),
    { enabled: !!detailUser }
  )
  const { data: detailWallet } = useQuery(
    ['admin-user-wallet', detailUser?.id],
    () => adminApi.userWallet(detailUser.id),
    { enabled: !!detailUser }
  )

  const awardMutation = useMutation(
    (body) => pointsApi.award(body),
    {
      onSuccess: () => {
        toast.success('Points awarded!')
        setAwardOpen(false)
        setAwardPoints('')
        setAwardReason('')
        setAwardRefId('')
        qc.invalidateQueries(['admin-user-points', awardUserId])
      },
      onError: (err) => toast.error(err.message || 'Failed to award points'),
    }
  )

  const roleMutation = useMutation(
    ({ id, role }) => adminApi.updateRole(id, { role }),
    {
      onSuccess: () => { toast.success('Role updated'); qc.invalidateQueries('admin-users') },
      onError: () => toast.error('Failed to update role'),
    }
  )

  const deleteMutation = useMutation(
    (id) => adminApi.deleteUser(id),
    {
      onSuccess: () => {
        toast.success('User deactivated')
        setDetailUser(null)
        qc.invalidateQueries('admin-users')
      },
      onError: () => toast.error('Failed to deactivate user'),
    }
  )

  const handleSearch = () => { setSearch(searchInput); reset() }

  const openDetail = (user) => { setDetailUser(user); setDetailTab('points') }

  const openAward = (userId) => {
    setAwardUserId(userId)
    setAwardOpen(true)
    setDetailUser(null)
  }

  const handleAward = () => {
    const pts = parseInt(awardPoints)
    if (!pts || !awardReason.trim() || !awardUserId) return toast.error('All fields required')
    awardMutation.mutate({
      user_id:      awardUserId,
      points:       pts,
      reason:       awardReason.trim(),
      ...(awardRefId.trim() && { reference_id: awardRefId.trim() }),
    })
  }

  const handleDelete = (user) => {
    if (!confirm(`Deactivate "${user.name}"? This cannot be undone here.`)) return
    deleteMutation.mutate(user.id)
  }

  const users = data?.data ?? []
  const total = data?.meta?.total ?? 0

  const pointsHistory = extractList(detailPoints?.data, 'history')
  const walletTxns    = extractList(detailWallet?.data,  'history')
  const pointsBalance = detailPoints?.data?.balance
  const walletBalance = detailWallet?.data?.balance_kobo ?? detailWallet?.data?.balance

  return (
    <div className="p-10 max-w-6xl">
      <PageHeader title="User Management" subtitle="Search and manage all users" />

      <div className="flex gap-3 mb-4">
        <input
          type="text"
          value={searchInput}
          onChange={e => setSearchInput(e.target.value)}
          placeholder="Search by name or email…"
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          className="max-w-sm"
        />
        <button className="btn btn-ghost btn-sm" onClick={handleSearch}>Search</button>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Name</th>
                <th className="table-th">Email</th>
                <th className="table-th">Role</th>
                <th className="table-th">Wallet</th>
                <th className="table-th">Joined</th>
                <th className="table-th"></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} className="table-td text-center text-muted italic">Loading…</td></tr>
              ) : users.length ? users.map(u => (
                <tr key={u.id} className="table-tr cursor-pointer" onClick={() => openDetail(u)}>
                  <td className="table-td font-medium text-text-primary">{u.name}</td>
                  <td className="table-td">{u.email}</td>
                  <td className="table-td"><Badge variant={u.role} /></td>
                  <td className="table-td font-mono text-xs">{fmtKobo(u.wallet_balance)}</td>
                  <td className="table-td">{fmtDate(u.created_at)}</td>
                  <td className="table-td">
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={e => { e.stopPropagation(); openDetail(u) }}
                    >
                      View →
                    </button>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={6}><EmptyState message="No users found" /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination offset={offset} total={total} onPrev={prev} onNext={() => next(total)} />
      </div>

      {/* User Detail Modal */}
      <Modal open={!!detailUser} onClose={() => setDetailUser(null)} title={detailUser?.name} width="w-[640px]">
        {detailUser && (
          <div>
            <p className="text-muted text-sm mb-4">{detailUser.email}</p>
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="stat-card p-4">
                <div className="text-xs text-muted uppercase tracking-wider mb-1">Points Balance</div>
                <div className="font-mono text-xl text-accent">{fmtPoints(pointsBalance)}</div>
              </div>
              <div className="stat-card p-4">
                <div className="text-xs text-muted uppercase tracking-wider mb-1">Wallet Balance</div>
                <div className="font-mono text-xl text-accent">{fmtKobo(walletBalance)}</div>
              </div>
            </div>

            <div className="flex gap-2 mb-5 flex-wrap">
              <button className="btn btn-success btn-sm" onClick={() => openAward(detailUser.id)}>
                + Award Points
              </button>
              {isSuperadmin && detailUser.role !== 'superadmin' && (
                <>
                  <select
                    defaultValue={detailUser.role}
                    className="text-xs h-8 w-28"
                    onChange={e => roleMutation.mutate({ id: detailUser.id, role: e.target.value })}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(detailUser)}
                    disabled={deleteMutation.isLoading}
                  >
                    Deactivate
                  </button>
                </>
              )}
            </div>

            {/* History tabs */}
            <div className="flex gap-1 bg-surface2 p-1 rounded-lg mb-3">
              {['points', 'wallet'].map(t => (
                <button
                  key={t}
                  onClick={() => setDetailTab(t)}
                  className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-all capitalize ${
                    detailTab === t ? 'bg-accent text-bg' : 'text-muted hover:text-text-primary'
                  }`}
                >
                  {t === 'points' ? 'Points History' : 'Wallet'}
                </button>
              ))}
            </div>

            {detailTab === 'points' && (
              <div className="overflow-x-auto max-h-52 overflow-y-auto rounded-lg border border-border">
                <table className="w-full">
                  <thead className="sticky top-0 bg-surface">
                    <tr>
                      <th className="table-th">Date</th>
                      <th className="table-th">Type</th>
                      <th className="table-th">Pts</th>
                      <th className="table-th">Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pointsHistory.length ? pointsHistory.map(e => (
                      <tr key={e.id} className="table-tr">
                        <td className="table-td">{fmtDate(e.created_at)}</td>
                        <td className="table-td"><Badge variant={e.type} /></td>
                        <td className={`table-td font-mono text-xs ${e.points > 0 ? 'text-success' : 'text-danger'}`}>
                          {e.points > 0 ? '+' : ''}{e.points}
                        </td>
                        <td className="table-td">{e.reason}</td>
                      </tr>
                    )) : (
                      <tr><td colSpan={4} className="table-td text-center text-muted italic">No history</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {detailTab === 'wallet' && (
              <div className="overflow-x-auto max-h-52 overflow-y-auto rounded-lg border border-border">
                <table className="w-full">
                  <thead className="sticky top-0 bg-surface">
                    <tr>
                      <th className="table-th">Date</th>
                      <th className="table-th">Type</th>
                      <th className="table-th">Amount</th>
                      <th className="table-th">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {walletTxns.length ? walletTxns.map(t => (
                      <tr key={t.id} className="table-tr">
                        <td className="table-td">{fmtDate(t.created_at)}</td>
                        <td className="table-td"><Badge variant={t.type} /></td>
                        <td className={`table-td font-mono text-xs ${t.type === 'credit' ? 'text-success' : 'text-danger'}`}>
                          {t.type === 'credit' ? '+' : '-'}{fmtKobo(t.amount)}
                        </td>
                        <td className="table-td"><Badge variant={t.status} /></td>
                      </tr>
                    )) : (
                      <tr><td colSpan={4} className="table-td text-center text-muted italic">No transactions</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-5">
              <button className="btn btn-ghost btn-sm" onClick={() => setDetailUser(null)}>Close</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Award Points Modal */}
      <Modal open={awardOpen} onClose={() => setAwardOpen(false)} title="Award Points">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1.5">User ID</label>
            <input type="text" value={awardUserId} onChange={e => setAwardUserId(e.target.value)} placeholder="UUID" />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1.5">Points</label>
            <input type="number" value={awardPoints} onChange={e => setAwardPoints(e.target.value)} placeholder="100" min="1" />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1.5">Reason</label>
            <input type="text" value={awardReason} onChange={e => setAwardReason(e.target.value)} placeholder="e.g. purchase_bonus" />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1.5">Reference ID <span className="normal-case text-muted">(optional)</span></label>
            <input type="text" value={awardRefId} onChange={e => setAwardRefId(e.target.value)} placeholder="e.g. order-12345" />
          </div>
          <div className="flex gap-3">
            <button className="btn btn-primary" onClick={handleAward} disabled={awardMutation.isLoading}>
              {awardMutation.isLoading ? 'Awarding…' : 'Award Points'}
            </button>
            <button className="btn btn-ghost" onClick={() => setAwardOpen(false)}>Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

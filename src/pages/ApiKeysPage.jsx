import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import { keysApi } from '@/lib/api'
import { fmtDate, extractList } from '@/lib/utils'
import PageHeader from '@/components/PageHeader'
import Badge from '@/components/Badge'
import Modal from '@/components/Modal'
import EmptyState from '@/components/EmptyState'
import { Copy, Check } from 'lucide-react'

export default function ApiKeysPage() {
  const [modalOpen, setModalOpen]   = useState(false)
  const [keyName, setKeyName]       = useState('')
  const [newKey, setNewKey]         = useState(null)
  const [copied, setCopied]         = useState(false)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery('api-keys', keysApi.list)

  const createMutation = useMutation(keysApi.create, {
    onSuccess: (data) => {
      setNewKey(data.data?.api_key ?? data.api_key)
      qc.invalidateQueries('api-keys')
    },
    onError: (err) => toast.error(err.message || 'Failed to create key'),
  })

  const deleteMutation = useMutation(keysApi.delete, {
    onSuccess: () => { toast.success('Key revoked'); qc.invalidateQueries('api-keys') },
    onError: () => toast.error('Failed to revoke key'),
  })

  const handleCreate = () => {
    if (!keyName.trim()) return toast.error('Enter a key name')
    createMutation.mutate({ name: keyName.trim() })
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(newKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast.success('Copied to clipboard')
  }

  const handleClose = () => {
    setModalOpen(false)
    setKeyName('')
    setNewKey(null)
    setCopied(false)
  }

  const keys = extractList(data, 'keys')

  return (
    <div className="p-10 max-w-4xl">
      <PageHeader
        title="API Keys"
        subtitle="Manage programmatic access to your account"
        action={
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
            + New Key
          </button>
        }
      />

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Name</th>
                <th className="table-th">Status</th>
                <th className="table-th">Last Used</th>
                <th className="table-th">Created</th>
                <th className="table-th"></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={5} className="table-td text-center text-muted italic">Loading…</td></tr>
              ) : keys.length ? keys.map(k => (
                <tr key={k.id} className="table-tr">
                  <td className="table-td font-medium text-text-primary">{k.name}</td>
                  <td className="table-td"><Badge variant={k.is_active ? 'active' : 'inactive'} /></td>
                  <td className="table-td">{k.last_used_at ? fmtDate(k.last_used_at) : 'Never'}</td>
                  <td className="table-td">{fmtDate(k.created_at)}</td>
                  <td className="table-td">
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => {
                        if (confirm(`Revoke "${k.name}"?`)) deleteMutation.mutate(k.id)
                      }}
                    >
                      Revoke
                    </button>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={5}><EmptyState icon="⌘" message="No API keys yet" /></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Key Modal */}
      <Modal open={modalOpen} onClose={handleClose} title="New API Key">
        {newKey ? (
          <div>
            <p className="text-sm text-muted mb-3">
              Copy this key now — it won't be shown again.
            </p>
            <div className="bg-surface2 border border-accent rounded-lg p-4 font-mono text-sm text-accent break-all mb-4">
              {newKey}
            </div>
            <div className="flex gap-3">
              <button className="btn btn-ghost btn-sm" onClick={handleCopy}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button className="btn btn-primary" onClick={handleClose}>Done</button>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-4">
              <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1.5">Key Name</label>
              <input
                type="text"
                value={keyName}
                onChange={e => setKeyName(e.target.value)}
                placeholder="e.g. Production App"
                maxLength={64}
                onKeyDown={e => e.key === 'Enter' && handleCreate()}
              />
            </div>
            <div className="flex gap-3">
              <button className="btn btn-primary" onClick={handleCreate} disabled={createMutation.isLoading}>
                {createMutation.isLoading ? 'Creating…' : 'Create Key'}
              </button>
              <button className="btn btn-ghost" onClick={handleClose}>Cancel</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

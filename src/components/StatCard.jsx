export default function StatCard({ label, value, sub, onClick }) {
  return (
    <div
      className={'stat-card' + (onClick ? ' cursor-pointer hover:border-accent/50 transition-colors' : '')}
      onClick={onClick}
    >
      <div className="text-xs text-muted uppercase tracking-wider mb-2">{label}</div>
      <div className="font-mono text-2xl font-medium text-accent">{value ?? '—'}</div>
      {sub && <div className="text-xs text-muted mt-1">{sub}</div>}
    </div>
  )
}

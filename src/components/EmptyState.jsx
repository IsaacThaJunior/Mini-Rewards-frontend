export default function EmptyState({ icon = '◎', message = 'No data yet' }) {
  return (
    <div className="py-16 text-center text-muted">
      <div className="text-4xl mb-3">{icon}</div>
      <div className="text-sm">{message}</div>
    </div>
  )
}

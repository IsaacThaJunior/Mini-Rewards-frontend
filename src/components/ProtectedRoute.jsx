import { Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

export function ProtectedRoute({ children, requireAdmin, requireSuperadmin }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (requireSuperadmin && user.role !== 'superadmin') return <Navigate to="/dashboard" replace />
  if (requireAdmin && user.role !== 'admin' && user.role !== 'superadmin') return <Navigate to="/dashboard" replace />
  return children
}

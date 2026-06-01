import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import {
  Shield, Users, ClipboardList, BarChart3,
  ScrollText, LogOut, ArrowLeft,
} from 'lucide-react'

function AdminNavItem({ to, icon: Icon, label, rose }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-150 ${
          isActive
            ? rose
              ? 'bg-rose-500/10 text-rose-300 font-medium'
              : 'bg-amber-500/10 text-amber-300 font-medium'
            : 'text-[#555b6e] hover:text-[#9ca3af] hover:bg-[#13151c]'
        }`
      }
    >
      <Icon size={15} className="flex-shrink-0" />
      {label}
    </NavLink>
  )
}

function AdminSection({ label, rose, children }) {
  return (
    <div className="mb-5">
      <div className={`text-[10px] font-semibold uppercase tracking-widest px-2 mb-1.5 ${
        rose ? 'text-rose-500/50' : 'text-amber-500/45'
      }`}>
        {label}
      </div>
      <div className="space-y-0.5">{children}</div>
    </div>
  )
}

export default function AdminLayout() {
  const { user, logout, isSuperadmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="flex flex-col min-h-screen" style={{ background: '#090a0d' }}>
      {/* ── Amber top bar ─────────────────────────────────────── */}
      <header className="h-11 flex-shrink-0 flex items-center px-5 gap-3"
        style={{ background: '#0c0e14', borderBottom: '1px solid rgba(245,158,11,0.18)' }}>

        <div className="flex items-center gap-2">
          <Shield size={13} className="text-amber-400" strokeWidth={2.5} />
          <span className="font-display text-[17px] leading-none text-amber-400">Nexus</span>
          <span className="text-amber-800 text-[11px] font-mono tracking-tight mt-px">/ admin</span>
        </div>

        <span className={`text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full border ${
          isSuperadmin
            ? 'bg-rose-500/10 text-rose-400 border-rose-500/25'
            : 'bg-amber-500/10 text-amber-400 border-amber-500/25'
        }`}>
          {isSuperadmin ? 'Superadmin' : 'Admin Console'}
        </span>

        <div className="ml-auto flex items-center gap-5">
          <span className="text-xs hidden sm:block" style={{ color: '#3d4251' }}>{user?.email}</span>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-1.5 text-xs transition-colors"
            style={{ color: '#555b6e' }}
            onMouseEnter={e => e.currentTarget.style.color = '#e8eaf0'}
            onMouseLeave={e => e.currentTarget.style.color = '#555b6e'}
          >
            <ArrowLeft size={11} />
            User view
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs transition-colors"
            style={{ color: '#555b6e' }}
            onMouseEnter={e => e.currentTarget.style.color = '#f87171'}
            onMouseLeave={e => e.currentTarget.style.color = '#555b6e'}
          >
            <LogOut size={11} />
            Sign out
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Admin sidebar ──────────────────────────────────── */}
        <aside className="w-52 flex flex-col py-5 flex-shrink-0"
          style={{ background: '#0b0c12', borderRight: '1px solid rgba(245,158,11,0.08)' }}>

          <nav className="flex-1 px-3">
            <AdminSection label="Admin">
              <AdminNavItem to="/admin/users"       icon={Users}         label="Users" />
              <AdminNavItem to="/admin/redemptions" icon={ClipboardList} label="Redemptions" />
            </AdminSection>

            {isSuperadmin && (
              <AdminSection label="Superadmin" rose>
                <AdminNavItem to="/admin/stats" icon={BarChart3}  label="System Stats" rose />
                <AdminNavItem to="/admin/audit" icon={ScrollText} label="Audit Logs"   rose />
              </AdminSection>
            )}
          </nav>

          {/* User chip */}
          <div className="px-3 pt-4" style={{ borderTop: '1px solid rgba(245,158,11,0.08)' }}>
            <div className="flex items-center gap-2.5 px-2 py-1">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold flex-shrink-0"
                style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', color: '#f59e0b' }}>
                {user?.name?.[0]?.toUpperCase() ?? '?'}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-medium truncate" style={{ color: '#9ca3af' }}>{user?.name}</div>
                <div className="text-[10px] capitalize" style={{ color: '#3d4251' }}>{user?.role}</div>
              </div>
            </div>
          </div>
        </aside>

        {/* ── Main content ───────────────────────────────────── */}
        <main className="flex-1 overflow-y-auto" style={{ background: '#090a0d' }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import {
  LayoutDashboard, Sparkles, Wallet, RotateCcw,
  KeyRound, Users, ClipboardList, BarChart3, ScrollText, LogOut,
} from 'lucide-react'

const NavItem = ({ to, icon: Icon, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
  >
    <Icon size={15} className="flex-shrink-0" />
    {label}
  </NavLink>
)

export default function Sidebar() {
  const { user, logout, isAdmin, isSuperadmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="w-60 min-h-screen bg-surface border-r border-border flex flex-col py-6 sticky top-0 h-screen overflow-y-auto flex-shrink-0">
      <div className="px-6 pb-6 border-b border-border mb-4">
        <span className="font-display text-2xl text-accent">Nexus</span>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        <SidebarSection label="Overview">
          <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
        </SidebarSection>

        <SidebarSection label="Account">
          <NavItem to="/points"      icon={Sparkles}       label="Points History" />
          <NavItem to="/wallet"      icon={Wallet}         label="Wallet" />
          <NavItem to="/redemptions" icon={RotateCcw}      label="Redemptions" />
          <NavItem to="/keys"        icon={KeyRound}       label="API Keys" />
        </SidebarSection>

        {isAdmin && (
          <SidebarSection label="Admin">
            <NavItem to="/admin/users"       icon={Users}         label="Users" />
            <NavItem to="/admin/redemptions" icon={ClipboardList} label="Redemptions Queue" />
          </SidebarSection>
        )}

        {isSuperadmin && (
          <SidebarSection label="Superadmin">
            <NavItem to="/admin/stats" icon={BarChart3}  label="System Stats" />
            <NavItem to="/admin/audit" icon={ScrollText} label="Audit Logs" />
          </SidebarSection>
        )}
      </nav>

      {/* User chip */}
      <div className="mt-auto px-6 pt-4 border-t border-border">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-accent/10 border border-accent flex items-center justify-center text-accent text-xs font-semibold flex-shrink-0">
            {user?.name?.[0]?.toUpperCase() ?? '?'}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{user?.name}</div>
            <div className="text-xs text-muted capitalize">{user?.role}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-xs text-muted hover:text-danger transition-colors"
        >
          <LogOut size={12} /> Sign out
        </button>
      </div>
    </aside>
  )
}

function SidebarSection({ label, children }) {
  return (
    <div className="mb-4">
      <div className="text-[10px] font-semibold text-muted uppercase tracking-widest px-2 mb-1">{label}</div>
      <div className="space-y-0.5">{children}</div>
    </div>
  )
}

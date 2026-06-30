import {
  ChevronRight,
  Download,
  Gauge,
  Link2,
  LogOut,
  Menu,
  Send,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useReadyToSettleMatches } from '../api/queries'
import { useAdminAuth } from '../auth/useAdminAuth'

const navigation = [
  { to: '/', label: 'Operations', icon: Gauge, end: true },
  { to: '/matches', label: 'Matches', icon: Link2, badge: true },
  { to: '/sell-deals', label: 'Sell deals', icon: Download },
  { to: '/buy-deals', label: 'Buy deals', icon: Send },
]

export const AppShell = () => {
  const [open, setOpen] = useState(false)
  const { logout } = useAdminAuth()
  const readyMatches = useReadyToSettleMatches()
  const readyCount = readyMatches.data?.length ?? 0

  return (
    <div className="app-shell">
      <button className="mobile-menu" onClick={() => setOpen((value) => !value)}>
        {open ? <X /> : <Menu />}
        <span>Menu</span>
      </button>
      <aside className={`sidebar ${open ? 'sidebar--open' : ''}`}>
        <div className="brand">
          <span>
            <strong>CARBX</strong>
            <small>Admin panel</small>
          </span>
        </div>
        <nav>
          <span className="nav-label">Workspace</span>
          {navigation.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) => (isActive ? 'nav-link nav-link--active' : 'nav-link')}
            >
              <Icon size={18} />
              <span>{label}</span>
              {badge && readyCount > 0 ? <span className="nav-badge">{readyCount}</span> : null}
              <ChevronRight className="nav-link__arrow" size={15} />
            </NavLink>
          ))}
        </nav>
        <button className="sidebar-logout" onClick={() => void logout()} type="button">
          <LogOut size={17} />
          <span>Sign out</span>
        </button>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}

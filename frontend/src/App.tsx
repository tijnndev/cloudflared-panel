import { NavLink, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth'
import { TunnelProvider, useTunnel } from './tunnel'
import { Icon, IconName } from './components/Icons'
import Dashboard from './pages/Dashboard'
import AddRoute from './pages/AddRoute'
import Browser from './pages/Browser'
import Settings from './pages/Settings'
import Services from './pages/Services'
import Login from './pages/Login'

const NAV: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: '/', label: 'Overview', icon: 'activity', end: true },
  { to: '/services', label: 'Services', icon: 'box' },
  { to: '/add', label: 'Add route', icon: 'plus' },
  { to: '/browse', label: 'Home browser', icon: 'folder' },
  { to: '/settings', label: 'Settings', icon: 'sliders' },
]

function TunnelLamp() {
  const { running, overview } = useTunnel()

  if (running === null) {
    return (
      <div className="tunnel-lamp">
        <span className="lamp-dot" />
        <span className="lamp-label">cloudflared</span>
        <span className="lamp-value">—</span>
      </div>
    )
  }

  return (
    <div className={`tunnel-lamp ${running ? 'is-up' : 'is-down'}`}>
      <span className="lamp-dot" />
      <span className="lamp-label">{overview?.tunnel || 'Tunnel'}</span>
      <span className="lamp-value">{running ? 'Running' : 'Stopped'}</span>
    </div>
  )
}

function AppShell() {
  const { logout, authRequired } = useAuth()

  return (
    <div className="layout">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="tunnel" size={20} />
          </span>
          <h1>Cloudflared Panel</h1>
        </div>
        <nav>
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="topbar-right">
          <TunnelLamp />
          {authRequired && (
            <button className="secondary logout-btn" onClick={logout}>
              <Icon name="logout" />
              Sign out
            </button>
          )}
        </div>
      </header>
      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/services" element={<Services />} />
          <Route path="/add" element={<AddRoute />} />
          <Route path="/browse" element={<Browser />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  const { authenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="login-screen">
        <div className="login-card">
          <div className="login-brand">
            <span className="brand-mark">
              <Icon name="tunnel" size={20} />
            </span>
            <h1>Cloudflared Panel</h1>
          </div>
          <p className="login-subtitle">Loading</p>
        </div>
      </div>
    )
  }

  if (!authenticated) {
    return <Login />
  }

  return (
    <TunnelProvider>
      <AppShell />
    </TunnelProvider>
  )
}
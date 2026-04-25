import { useState, useEffect } from 'react'
import { Outlet, useNavigate, NavLink } from 'react-router-dom'
import { Menu, X, Bell, Search, Upload, Sun, Moon } from 'lucide-react'
import Sidebar from './Sidebar'
import NotificationDropdown from '../common/NotificationDropdown'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifOpen,   setNotifOpen]   = useState(false)
  const { user, unreadCount } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  // Cmd+K → search
  useEffect(() => {
    const fn = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        navigate('/search')
      }
    }
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [navigate])

  // Close sidebar on navigation
  useEffect(() => {
    setSidebarOpen(false)
  }, [])

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-primary)' }}>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 xl:w-64 flex-shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 z-10 animate-slide-in-right">
            <Sidebar />
          </aside>
          <button
            onClick={() => setSidebarOpen(false)}
            className="absolute z-20 p-2 rounded-full text-white"
            style={{ left: '272px', top: '16px', background: 'var(--bg-elevated)' }}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* ── Top bar ───────────────────────────────────────────────────── */}
        <header className="flex items-center gap-3 px-4 sm:px-6 py-3 flex-shrink-0 header-bg">

          {/* Mobile menu button */}
          <button className="lg:hidden p-2 rounded-lg transition-colors flex-shrink-0"
            style={{ color: 'var(--text-secondary)' }}
            onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>

          {/* Search bar */}
          <button
            className="hidden sm:flex flex-1 max-w-sm items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-left transition-all"
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-muted)',
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(233,30,140,0.3)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
            onClick={() => navigate('/search')}>
            <Search size={14} className="flex-shrink-0" />
            <span className="flex-1">Search research…</span>
            <div className="hidden xl:flex gap-1 items-center opacity-60">
              <kbd className="text-[10px] px-1.5 py-0.5 rounded font-mono"
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)' }}>
                ⌘K
              </kbd>
            </div>
          </button>

          <div className="flex-1 lg:hidden" />

          {/* Right actions */}
          <div className="flex items-center gap-1.5 flex-shrink-0">

            {/* Upload shortcut */}
            <button onClick={() => navigate('/upload')}
              className="hidden md:flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg transition-all"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(233,30,140,0.35)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}>
              <Upload size={12} style={{ color: 'var(--accent)' }} />
              Upload
            </button>

            {/* Mobile theme toggle */}
            <button onClick={toggleTheme}
              className="lg:hidden p-2 rounded-lg transition-all"
              style={{ color: 'var(--text-secondary)', background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}>
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(o => !o)}
                className="relative p-2 rounded-lg transition-colors"
                style={{ color: 'var(--text-secondary)' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 text-white text-[9px] flex items-center justify-center font-bold rounded-full animate-pulse"
                    style={{ background: 'var(--accent)', boxShadow: '0 0 8px rgba(233,30,140,0.5)' }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && <NotificationDropdown onClose={() => setNotifOpen(false)} />}
            </div>

            {/* Avatar */}
            <button onClick={() => navigate('/profile')}
              className="w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110"
              style={{ background: 'linear-gradient(135deg,#e91e8c,#5563f5)', boxShadow: '0 0 12px rgba(233,30,140,0.35)' }}
              title={user?.name}>
              <span className="text-white font-bold text-xs"
                style={{ fontFamily: 'Syne,sans-serif' }}>
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </button>
          </div>
        </header>

        {/* ── Page content ──────────────────────────────────────────────── */}
        <main className="flex-1 overflow-y-auto scrollbar-thin"
          style={{ background: 'var(--bg-primary)' }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

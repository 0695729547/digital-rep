import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Bell, CheckCheck, CheckCircle, AlertCircle, Info, Trash2, ExternalLink } from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import clsx from 'clsx'

const TYPE_CONFIG = {
  success: { icon: CheckCircle, color: '#10b981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.25)' },
  error:   { icon: AlertCircle, color: '#ef4444', bg: 'rgba(239,68,68,0.12)',   border: 'rgba(239,68,68,0.25)'   },
  warning: { icon: AlertCircle, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.25)' },
  info:    { icon: Info,        color: '#0ea5e9', bg: 'rgba(14,165,233,0.12)', border: 'rgba(14,165,233,0.25)' },
}

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllRead, unreadCount } = useAuth()
  const [filter, setFilter] = useState('all')
  const navigate = useNavigate()

  const filtered = notifications.filter(n => {
    if (filter === 'unread') return !n.read
    if (filter === 'read')   return n.read
    return true
  })

  const handleClick = (n) => {
    markNotificationRead(n._id)
    if (n.documentId) navigate(`/documents/${n.documentId}`)
  }

  return (
    <div className="page-container py-8 max-w-3xl animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1"
            style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
            <Bell style={{ color: 'var(--accent)' }} size={26} />
            Notifications
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead}
            className="btn-secondary flex items-center gap-2 text-sm px-4 py-2">
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 p-1 rounded-xl w-fit mb-6"
        style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}>
        {[['all', 'All', notifications.length], ['unread', 'Unread', unreadCount], ['read', 'Read', notifications.length - unreadCount]].map(([v, l, count]) => (
          <button key={v} onClick={() => setFilter(v)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2"
            style={{
              background: filter === v ? 'var(--bg-card)' : 'transparent',
              color: filter === v ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontFamily: 'Syne,sans-serif',
            }}>
            {l}
            <span className="text-xs px-1.5 py-0.5 rounded-full"
              style={{ background: filter === v ? 'rgba(233,30,140,0.15)' : 'var(--bg-surface)', color: filter === v ? 'var(--accent)' : 'var(--text-muted)' }}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {/* Notification list */}
      {filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'var(--bg-elevated)' }}>
            <Bell size={28} style={{ color: 'var(--text-muted)' }} />
          </div>
          <h3 className="font-display font-semibold text-lg mb-2"
            style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
            {filter === 'unread' ? 'All caught up!' : 'No notifications'}
          </h3>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {filter === 'unread' ? 'You have no unread notifications' : 'Notifications will appear here'}
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          {filtered.map((n, i) => {
            const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.info
            const Icon = cfg.icon
            return (
              <div key={n._id}
                className="flex items-start gap-4 p-5 cursor-pointer transition-colors"
                style={{
                  borderBottom: i < filtered.length - 1 ? '1px solid var(--border-color)' : 'none',
                  background: !n.read ? 'rgba(233,30,140,0.03)' : 'transparent',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
                onMouseLeave={e => e.currentTarget.style.background = !n.read ? 'rgba(233,30,140,0.03)' : 'transparent'}
                onClick={() => handleClick(n)}>

                {/* Icon */}
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}>
                  <Icon size={18} style={{ color: cfg.color }} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm leading-relaxed"
                    style={{ color: n.read ? 'var(--text-secondary)' : 'var(--text-primary)', fontWeight: n.read ? 400 : 500 }}>
                    {n.message}
                  </p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>·</span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {format(new Date(n.createdAt), 'MMM d, yyyy')}
                    </span>
                  </div>
                </div>

                {/* Right actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {!n.read && (
                    <div className="w-2 h-2 rounded-full" style={{ background: 'var(--accent)' }} />
                  )}
                  {n.documentId && (
                    <span style={{ color: 'var(--accent)' }}>
                      <ExternalLink size={14} />
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

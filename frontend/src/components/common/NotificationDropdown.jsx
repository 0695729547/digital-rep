import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Bell, CheckCheck, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const typeIcon = {
  success: <CheckCircle size={14} className="text-emerald-400 flex-shrink-0" />,
  error:   <AlertCircle size={14} className="text-red-400    flex-shrink-0" />,
  warning: <AlertCircle size={14} className="text-amber-400  flex-shrink-0" />,
  info:    <Info        size={14} className="text-blue-400   flex-shrink-0" />,
}

export default function NotificationDropdown({ onClose }) {
  const { notifications, markNotificationRead, markAllRead } = useAuth()
  const ref      = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const fn = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose() }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [onClose])

  const handleClick = (n) => {
    markNotificationRead(n._id)
    if (n.documentId) { navigate(`/documents/${n.documentId}`); onClose() }
  }

  return (
    <div ref={ref}
      className="absolute right-0 top-12 w-80 sm:w-96 z-50 animate-slide-up rounded-2xl overflow-hidden shadow-lg"
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: '1px solid var(--border-color)' }}>
        <div className="flex items-center gap-2">
          <Bell size={15} style={{ color: 'var(--accent)' }} />
          <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
            Notifications
          </span>
        </div>
        {notifications.some(n => !n.read) && (
          <button onClick={markAllRead}
            className="flex items-center gap-1 text-xs transition-colors hover:opacity-80"
            style={{ color: 'var(--accent)' }}>
            <CheckCheck size={12} /> Mark all read
          </button>
        )}
      </div>

      {/* List */}
      <div className="max-h-80 overflow-y-auto scrollbar-thin">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-10 px-4 text-center">
            <div className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ background: 'var(--bg-elevated)' }}>
              <Bell size={20} style={{ color: 'var(--text-muted)' }} />
            </div>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No notifications yet</p>
          </div>
        ) : (
          notifications.map(n => (
            <button key={n._id} onClick={() => handleClick(n)}
              className="w-full flex items-start gap-3 px-4 py-3 text-left transition-colors"
              style={{
                borderBottom: '1px solid var(--border-color)',
                background: !n.read ? 'rgba(233,30,140,0.05)' : 'transparent',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
              onMouseLeave={e => e.currentTarget.style.background = !n.read ? 'rgba(233,30,140,0.05)' : 'transparent'}>
              <div className="mt-0.5">{typeIcon[n.type] || typeIcon.info}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm leading-snug" style={{ color: n.read ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
                  {n.message}
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                </p>
              </div>
              {!n.read && (
                <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: 'var(--accent)' }} />
              )}
            </button>
          ))
        )}
      </div>
    </div>
  )
}

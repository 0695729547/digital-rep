import { Link } from 'react-router-dom'
import { Eye, Download, Bookmark, BookmarkCheck, Calendar, User, Tag } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import clsx from 'clsx'

export default function DocumentCard({ document: doc, onBookmark, isBookmarked, compact }) {
  const statusBadge = { approved: 'badge-success', pending: 'badge-warning', rejected: 'badge-error' }

  return (
    <div className="card-hover p-5 flex flex-col gap-4">
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {doc.category && (
            <span className="badge text-xs" style={{
              background: `${doc.category.color}18`,
              color: doc.category.color,
              border: `1px solid ${doc.category.color}30`,
            }}>
              {doc.category.icon} {doc.category.name}
            </span>
          )}
          {doc.status && doc.status !== 'approved' && (
            <span className={`badge ${statusBadge[doc.status]}`}>{doc.status}</span>
          )}
        </div>
        {onBookmark && (
          <button
            onClick={(e) => { e.preventDefault(); onBookmark(doc._id) }}
            className="p-1.5 rounded-lg transition-all flex-shrink-0"
            style={{
              color: isBookmarked ? 'var(--accent)' : 'var(--text-muted)',
              background: isBookmarked ? 'rgba(233,30,140,0.1)' : 'transparent',
            }}
          >
            {isBookmarked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
          </button>
        )}
      </div>

      {/* Title & abstract */}
      <div className="flex-1">
        <Link to={`/documents/${doc._id}`}>
          <h3 className="font-display font-semibold text-sm leading-snug line-clamp-2 mb-2 transition-colors hover:opacity-80"
            style={{ color: 'var(--text-primary)' }}>
            {doc.title}
          </h3>
        </Link>
        {!compact && (
          <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
            {doc.abstract}
          </p>
        )}
      </div>

      {/* Meta */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <User size={11} style={{ color: 'var(--text-muted)' }} />
          <span className="truncate">{Array.isArray(doc.authors) ? doc.authors.join(', ') : doc.authors}</span>
        </div>
        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <span className="flex items-center gap-1"><Calendar size={10} />{doc.year}</span>
          <span>·</span>
          <span className="truncate">{doc.department}</span>
        </div>
        {!compact && doc.keywords?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {doc.keywords.slice(0, 3).map(kw => (
              <span key={kw} className="text-xs px-2 py-0.5 rounded-md"
                style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }}>
                {kw}
              </span>
            ))}
            {doc.keywords.length > 3 && (
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>+{doc.keywords.length - 3}</span>
            )}
          </div>
        )}
      </div>

      {/* Stats footer */}
      <div className="flex items-center gap-4 pt-3" style={{ borderTop: '1px solid var(--border-color)' }}>
        <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
          <Eye size={12} className="text-blue-400" />
          {(doc.views || 0).toLocaleString()}
        </span>
        <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
          <Download size={12} className="text-emerald-400" />
          {(doc.downloads || 0).toLocaleString()}
        </span>
        {doc.createdAt && (
          <span className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>
            {formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })}
          </span>
        )}
      </div>
    </div>
  )
}

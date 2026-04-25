import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { documentAPI, bookmarkAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import DocumentCard from '../components/documents/DocumentCard'
import { Download, Bookmark, BookmarkCheck, Eye, ArrowLeft, Calendar, User, Building2, FileText, ExternalLink, Share2, Loader2, AlertCircle, ChevronRight, Tag } from 'lucide-react'
import { format, formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

export default function DocumentDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [doc,          setDoc]          = useState(null)
  const [related,      setRelated]      = useState([])
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [loading,      setLoading]      = useState(true)
  const [downloading,  setDownloading]  = useState(false)

  useEffect(() => {
    setLoading(true)
    documentAPI.getOne(id)
      .then(r => { setDoc(r.data.document); setRelated(r.data.related || []); setIsBookmarked(r.data.isBookmarked || false) })
      .catch(err => { toast.error(err.response?.data?.message || 'Not found'); navigate('/search') })
      .finally(() => setLoading(false))
    window.scrollTo(0, 0)
  }, [id])

  const handleDownload = async () => {
    setDownloading(true)
    try {
      const r = await documentAPI.trackDownload(id)
      const a = Object.assign(document.createElement('a'), { href: r.data.fileUrl, target: '_blank', rel: 'noopener noreferrer' })
      a.click()
      toast.success('Download started!')
      setDoc(p => ({ ...p, downloads: (p.downloads || 0) + 1 }))
    } catch { toast.error('Download failed') }
    finally { setDownloading(false) }
  }

  const handleBookmark = async () => {
    try {
      const r = await bookmarkAPI.toggle(id)
      setIsBookmarked(r.data.bookmarked)
      toast.success(r.data.message)
    } catch { toast.error('Failed') }
  }

  const handleShare = () => {
    if (navigator.share) { navigator.share({ title: doc.title, url: window.location.href }) }
    else { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!') }
  }

  if (loading) return (
    <div className="page-container py-8">
      <div className="skeleton h-5 w-36 rounded mb-6" />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 card p-8 space-y-4">
          <div className="skeleton h-6 w-28 rounded-full" />
          <div className="skeleton h-9 w-full rounded" />
          <div className="skeleton h-7 w-2/3 rounded" />
          <div className="flex gap-2"><div className="skeleton h-9 w-32 rounded-xl" /><div className="skeleton h-9 w-32 rounded-xl" /></div>
          <div className="skeleton h-36 rounded-xl" />
          <div className="space-y-2">{Array.from({length:5}).map((_,i)=><div key={i} className="skeleton h-4 rounded" style={{width:`${75+i*5}%`}} />)}</div>
        </div>
        <div className="card p-6 space-y-3 h-fit">
          {Array.from({length:3}).map((_,i)=><div key={i} className="skeleton h-11 rounded-xl" />)}
        </div>
      </div>
    </div>
  )
  if (!doc) return null

  const statusBadge = { approved: 'badge-success', pending: 'badge-warning', rejected: 'badge-error' }

  return (
    <div className="page-container py-8 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 transition-colors hover:opacity-80" style={{ color: 'var(--text-secondary)' }}>
          <ArrowLeft size={14} /> Back
        </button>
        <ChevronRight size={13} />
        <span className="truncate" style={{ color: 'var(--text-secondary)' }}>{doc.title}</span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main */}
        <div className="xl:col-span-2 space-y-5">
          <div className="card p-8">
            {/* Badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              {doc.category && (
                <span className="badge" style={{ background: `${doc.category.color}18`, color: doc.category.color, border: `1px solid ${doc.category.color}30` }}>
                  {doc.category.icon} {doc.category.name}
                </span>
              )}
              <span className={`badge ${statusBadge[doc.status]}`}>{doc.status}</span>
            </div>

            <h1 className="font-display font-bold text-2xl sm:text-3xl leading-snug mb-5"
              style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
              {doc.title}
            </h1>

            {/* Authors */}
            <div className="flex flex-wrap gap-2 mb-6">
              {doc.authors?.map((a, i) => (
                <Link key={i} to={`/search?author=${encodeURIComponent(a)}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all"
                  style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                  <User size={12} /> {a}
                </Link>
              ))}
            </div>

            {/* Meta grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-xl mb-6"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}>
              {[
                [Calendar, 'Year', doc.year],
                [Building2, 'Department', doc.department],
                [FileText, 'Institution', doc.institution || 'CoICT - UDSM'],
                [Eye, 'Views', (doc.views || 0).toLocaleString()],
                [Download, 'Downloads', (doc.downloads || 0).toLocaleString()],
                [Calendar, 'Uploaded', doc.createdAt ? format(new Date(doc.createdAt), 'MMM d, yyyy') : '—'],
              ].map(([Icon, label, value]) => (
                <div key={label}>
                  <p className="flex items-center gap-1 text-xs mb-0.5" style={{ color: 'var(--text-muted)' }}>
                    <Icon size={10} /> {label}
                  </p>
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{value}</p>
                </div>
              ))}
            </div>

            {/* Abstract */}
            <div>
              <h2 className="font-display font-semibold text-lg mb-3" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>Abstract</h2>
              <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text-secondary)' }}>{doc.abstract}</p>
            </div>
          </div>

          {/* Keywords & tags */}
          {(doc.keywords?.length > 0 || doc.tags?.length > 0) && (
            <div className="card p-6">
              {doc.keywords?.length > 0 && (
                <div className="mb-4">
                  <h3 className="font-display font-semibold text-sm mb-3 flex items-center gap-2"
                    style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
                    <Tag size={13} style={{ color: 'var(--accent)' }} /> Keywords
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {doc.keywords.map(kw => (
                      <Link key={kw} to={`/search?keyword=${encodeURIComponent(kw)}`}
                        className="px-3 py-1.5 rounded-lg text-xs transition-all"
                        style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
                        onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                        #{kw}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {doc.tags?.length > 0 && (
                <div>
                  <h3 className="font-display font-semibold text-sm mb-3" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {doc.tags.map(t => <span key={t} className="badge" style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }}>{t}</span>)}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Related */}
          {related.length > 0 && (
            <div>
              <h2 className="font-display font-bold text-xl mb-4" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>Related Research</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {related.map(r => <DocumentCard key={r._id} document={r} compact />)}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar actions */}
        <div className="space-y-4">
          <div className="card p-5 space-y-3 sticky top-4">
            <h3 className="font-display font-semibold text-sm mb-1" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>Actions</h3>

            {doc.status === 'approved' ? (
              <button onClick={handleDownload} disabled={downloading} className="btn-primary w-full flex items-center justify-center gap-2 text-sm">
                {downloading ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
                {downloading ? 'Preparing…' : 'Download PDF'}
              </button>
            ) : (
              <div className="flex items-center gap-2 p-3 rounded-xl text-sm" style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', color: '#f59e0b' }}>
                <AlertCircle size={14} className="flex-shrink-0" />
                Document is {doc.status} — not available yet.
              </div>
            )}

            <button onClick={handleBookmark} className="btn-secondary w-full flex items-center justify-center gap-2 text-sm"
              style={isBookmarked ? { borderColor: 'rgba(233,30,140,0.4)', color: 'var(--accent)' } : {}}>
              {isBookmarked ? <BookmarkCheck size={15} style={{ color: 'var(--accent)' }} /> : <Bookmark size={15} />}
              {isBookmarked ? 'Bookmarked' : 'Save to Bookmarks'}
            </button>

            <button onClick={handleShare} className="btn-ghost w-full flex items-center justify-center gap-2 text-sm">
              <Share2 size={14} /> Share
            </button>

            {doc.fileUrl && doc.status === 'approved' && (
              <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full flex items-center justify-center gap-2 text-sm">
                <ExternalLink size={14} /> Open in Browser
              </a>
            )}
          </div>

          {/* Uploader */}
          {doc.uploadedBy && (
            <div className="card p-5">
              <h3 className="font-display font-semibold text-sm mb-4" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>Submitted By</h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg,#e91e8c,#5563f5)', boxShadow: '0 0 12px rgba(233,30,140,0.3)' }}>
                  <span className="text-white font-bold text-sm">{doc.uploadedBy.name?.charAt(0)}</span>
                </div>
                <div>
                  <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{doc.uploadedBy.name}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{doc.uploadedBy.department}</p>
                </div>
              </div>
            </div>
          )}

          {/* File info */}
          <div className="card p-5">
            <h3 className="font-display font-semibold text-sm mb-4" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>File Info</h3>
            <dl className="space-y-2.5">
              {[
                ['Format', 'PDF Document'],
                ['Language', doc.language || 'English'],
                doc.fileSize && ['Size', `${(doc.fileSize/1024/1024).toFixed(1)} MB`],
                ['Version', `v${doc.version || 1}`],
                doc.createdAt && ['Published', formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })],
              ].filter(Boolean).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between">
                  <dt className="text-xs" style={{ color: 'var(--text-muted)' }}>{k}</dt>
                  <dd className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
}

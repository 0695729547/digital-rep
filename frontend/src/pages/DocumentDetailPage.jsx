import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { documentAPI, bookmarkAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import DocumentCard from '../components/documents/DocumentCard'
import DocumentReader from '../components/documents/DocumentReader'
import {
  Download, Bookmark, BookmarkCheck, Eye, ArrowLeft, Calendar,
  User, Building2, FileText, ExternalLink, Share2, Loader2,
  AlertCircle, ChevronRight, Tag, Volume2, VolumeX, Edit3,
  Trash2, EyeOff, Eye as EyeIcon, MoreVertical, Check, X,
} from 'lucide-react'
import { format, formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

const DEGREE_LABELS = {
  bachelor:'Bachelor Degree', master:'Master Degree', phd:'PhD / Doctorate',
  diploma:'Diploma', certificate:'Certificate', other:'Other',
}

export default function DocumentDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate  = useNavigate()

  const [doc,          setDoc]          = useState(null)
  const [related,      setRelated]      = useState([])
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [loading,      setLoading]      = useState(true)
  const [downloading,  setDownloading]  = useState(false)
  const [readerOpen,   setReaderOpen]   = useState(false)
  const [showActions,  setShowActions]  = useState(false)
  const [editMode,     setEditMode]     = useState(false)
  const [editForm,     setEditForm]     = useState({})
  const [saving,       setSaving]       = useState(false)
  const [deleting,     setDeleting]     = useState(false)
  const [confirmDel,   setConfirmDel]   = useState(false)

  useEffect(() => {
    setLoading(true)
    documentAPI.getOne(id)
      .then(r => {
        setDoc(r.data.document)
        setRelated(r.data.related || [])
        setIsBookmarked(r.data.isBookmarked || false)
        setEditForm({
          title:      r.data.document.title,
          abstract:   r.data.document.abstract,
          keywords:   r.data.document.keywords?.join(', ') || '',
          tags:       r.data.document.tags?.join(', ') || '',
          supervisor: r.data.document.supervisor || '',
        })
      })
      .catch(err => { toast.error(err.response?.data?.message || 'Not found'); navigate('/search') })
      .finally(() => setLoading(false))
    window.scrollTo(0, 0)
  }, [id])

  const isOwner   = user && doc && doc.uploadedBy?._id?.toString() === user._id
  const isAdmin   = user?.role === 'admin'
  const isLecturer = user?.role === 'lecturer' && user?.department === doc?.department
  const canManage = isOwner || isAdmin || isLecturer

  const handleDownload = async () => {
    if (!user) { toast.error('Please sign in to download documents'); navigate('/login'); return }
    setDownloading(true)
    try {
      const r = await documentAPI.trackDownload(id)
      const a = Object.assign(document.createElement('a'), {
        href: r.data.fileUrl, target: '_blank', rel: 'noopener noreferrer',
        download: r.data.fileName || 'document',
      })
      a.click()
      toast.success('Download started!')
      setDoc(p => ({ ...p, downloads: (p.downloads || 0) + 1 }))
    } catch { toast.error('Download failed') }
    finally { setDownloading(false) }
  }

  const handleBookmark = async () => {
    if (!user) { toast.error('Sign in to bookmark documents'); return }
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

  const handleHide = async () => {
    try {
      const r = await documentAPI.toggleHide(id)
      setDoc(p => ({ ...p, hiddenByAuthor: r.data.hidden }))
      toast.success(r.data.message)
      setShowActions(false)
    } catch { toast.error('Failed') }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await documentAPI.delete(id)
      toast.success('Document deleted')
      navigate('/my-uploads')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete')
    } finally { setDeleting(false); setConfirmDel(false) }
  }

  const handleSaveEdit = async () => {
    setSaving(true)
    try {
      const r = await documentAPI.update(id, editForm)
      setDoc(r.data.document)
      setEditMode(false)
      toast.success('Document updated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally { setSaving(false) }
  }

  if (loading) return (
    <div className="page-container py-8">
      <div className="skeleton h-4 w-36 rounded mb-6"/>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 card p-8 space-y-4">
          <div className="skeleton h-6 w-28 rounded-full"/>
          <div className="skeleton h-8 w-full rounded"/>
          <div className="skeleton h-7 w-2/3 rounded"/>
          <div className="skeleton h-32 rounded-xl"/>
          {Array.from({length:4}).map((_,i)=><div key={i} className="skeleton h-4 rounded" style={{width:`${75+i*5}%`}}/>)}
        </div>
        <div className="card p-6 space-y-3 h-fit">
          {Array.from({length:4}).map((_,i)=><div key={i} className="skeleton h-11 rounded-xl"/>)}
        </div>
      </div>
    </div>
  )
  if (!doc) return null

  const statusBadge = { approved:'badge-success', pending:'badge-warning', rejected:'badge-error', hidden:'badge-info' }
  const fileExt = doc.fileName?.split('.').pop()?.toUpperCase() || 'FILE'

  return (
    <div className="page-container py-8 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm mb-6" style={{ color:'var(--text-muted)' }}>
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-1 transition-colors hover:opacity-70"
          style={{ color:'var(--text-secondary)' }}>
          <ArrowLeft size={14}/> Back
        </button>
        <ChevronRight size={13}/>
        <span className="truncate" style={{ color:'var(--text-secondary)' }}>{doc.title}</span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* ── Main content ───────────────────────────────────── */}
        <div className="xl:col-span-2 space-y-5">

          {/* Title card */}
          <div className="card p-8">
            {/* Badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              {doc.category && (
                <span className="badge" style={{ background:`${doc.category.color}18`, color:doc.category.color, border:`1px solid ${doc.category.color}30` }}>
                  {doc.category.icon} {doc.category.name}
                </span>
              )}
              <span className={`badge ${statusBadge[doc.status]}`}>{doc.status}</span>
              {doc.degreeLevel && (
                <span className="badge" style={{ background:'rgba(85,99,245,0.12)', color:'#818cf8', border:'1px solid rgba(85,99,245,0.25)' }}>
                  🎓 {DEGREE_LABELS[doc.degreeLevel] || doc.degreeLevel}
                </span>
              )}
              {doc.hiddenByAuthor && (
                <span className="badge-info">Hidden by author</span>
              )}
              <span className="badge" style={{ background:'var(--bg-elevated)', color:'var(--text-muted)', border:'1px solid var(--border-color)' }}>
                📎 {fileExt}
              </span>
            </div>

            {/* Title — editable */}
            {editMode ? (
              <div className="mb-5">
                <label className="label">Title</label>
                <input className="input text-lg font-bold" value={editForm.title}
                  onChange={e => setEditForm(p=>({...p,title:e.target.value}))} style={{fontFamily:'Syne,sans-serif'}}/>
              </div>
            ) : (
              <h1 className="font-display font-bold text-2xl sm:text-3xl leading-snug mb-5"
                style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
                {doc.title}
              </h1>
            )}

            {/* Authors */}
            <div className="flex flex-wrap gap-2 mb-6">
              {doc.authors?.map((a,i) => (
                <Link key={i} to={`/search?search=${encodeURIComponent(a)}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all"
                  style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)', color:'var(--text-secondary)' }}
                  onMouseEnter={e=>e.currentTarget.style.color='var(--accent)'}
                  onMouseLeave={e=>e.currentTarget.style.color='var(--text-secondary)'}>
                  <User size={12}/> {a}
                </Link>
              ))}
            </div>

            {/* Meta grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-xl mb-6"
              style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)' }}>
              {[
                [Calendar,'Year',doc.year],
                [Building2,'Department',doc.department],
                [FileText,'Institution',doc.institution||'CoICT - UDSM'],
                [Eye,'Views',(doc.views||0).toLocaleString()],
                [Download,'Downloads',(doc.downloads||0).toLocaleString()],
                [Calendar,'Uploaded', doc.createdAt ? format(new Date(doc.createdAt),'MMM d, yyyy') : '—'],
                ...(doc.supervisor ? [[User,'Supervisor',doc.supervisor]] : []),
                ...(doc.pages ? [[FileText,'Pages',`${doc.pages} pages`]] : []),
              ].map(([Icon,label,value]) => (
                <div key={label}>
                  <p className="flex items-center gap-1 text-xs mb-0.5" style={{ color:'var(--text-muted)' }}>
                    <Icon size={10}/> {label}
                  </p>
                  <p className="text-sm font-medium" style={{ color:'var(--text-primary)' }}>{value}</p>
                </div>
              ))}
            </div>

            {/* Abstract — editable */}
            <div>
              <h2 className="font-display font-semibold text-lg mb-3"
                style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
                Abstract
              </h2>
              {editMode ? (
                <textarea rows={8} className="input resize-none" value={editForm.abstract}
                  onChange={e => setEditForm(p=>({...p,abstract:e.target.value}))}/>
              ) : (
                <p className="text-sm leading-relaxed whitespace-pre-wrap"
                  style={{ color:'var(--text-secondary)' }}>
                  {doc.abstract}
                </p>
              )}
            </div>

            {/* Edit mode controls */}
            {editMode && (
              <div className="mt-5 space-y-4 pt-5" style={{ borderTop:'1px solid var(--border-color)' }}>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Keywords (comma-separated)</label>
                    <input className="input text-sm" value={editForm.keywords}
                      onChange={e=>setEditForm(p=>({...p,keywords:e.target.value}))} placeholder="keyword1, keyword2"/>
                  </div>
                  <div>
                    <label className="label">Tags (comma-separated)</label>
                    <input className="input text-sm" value={editForm.tags}
                      onChange={e=>setEditForm(p=>({...p,tags:e.target.value}))} placeholder="tag1, tag2"/>
                  </div>
                  <div>
                    <label className="label">Supervisor</label>
                    <input className="input text-sm" value={editForm.supervisor}
                      onChange={e=>setEditForm(p=>({...p,supervisor:e.target.value}))} placeholder="Dr. Smith"/>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={handleSaveEdit} disabled={saving}
                    className="btn-primary flex items-center gap-2 text-sm">
                    {saving?<Loader2 size={14} className="animate-spin"/>:<Check size={14}/>} Save Changes
                  </button>
                  <button onClick={() => setEditMode(false)} className="btn-secondary text-sm flex items-center gap-2">
                    <X size={14}/> Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Keywords & tags */}
          {(doc.keywords?.length > 0 || doc.tags?.length > 0) && (
            <div className="card p-6">
              {doc.keywords?.length > 0 && (
                <div className="mb-4">
                  <h3 className="font-display font-semibold text-sm mb-3 flex items-center gap-2"
                    style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
                    <Tag size={13} style={{ color:'var(--accent)' }}/> Keywords
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {doc.keywords.map(kw => (
                      <Link key={kw} to={`/search?keyword=${encodeURIComponent(kw)}`}
                        className="px-3 py-1.5 rounded-lg text-xs transition-all"
                        style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)', color:'var(--text-secondary)' }}
                        onMouseEnter={e=>e.currentTarget.style.color='var(--accent)'}
                        onMouseLeave={e=>e.currentTarget.style.color='var(--text-secondary)'}>
                        #{kw}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {doc.tags?.length > 0 && (
                <div>
                  <h3 className="font-display font-semibold text-sm mb-3"
                    style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {doc.tags.map(t => (
                      <span key={t} className="badge"
                        style={{ background:'var(--bg-elevated)', color:'var(--text-secondary)', border:'1px solid var(--border-color)' }}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Related */}
          {related.length > 0 && (
            <div>
              <h2 className="font-display font-bold text-xl mb-4"
                style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
                Related Research
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {related.map(r => <DocumentCard key={r._id} document={r} compact/>)}
              </div>
            </div>
          )}
        </div>

        {/* ── Sidebar ────────────────────────────────────────── */}
        <div className="space-y-4">

          {/* Actions card */}
          <div className="card p-5 space-y-3 sticky top-4">
            <h3 className="font-display font-semibold text-sm"
              style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
              Document Actions
            </h3>

            {doc.status === 'approved' && !doc.hiddenByAuthor ? (
              <button onClick={handleDownload} disabled={downloading}
                className="btn-primary w-full flex items-center justify-center gap-2 text-sm">
                {downloading ? <Loader2 size={15} className="animate-spin"/> : <Download size={15}/>}
                {downloading ? 'Preparing…' : `Download ${fileExt}`}
              </button>
            ) : (
              <div className="flex items-center gap-2 p-3 rounded-xl text-sm"
                style={{ background:'rgba(245,158,11,0.1)', border:'1px solid rgba(245,158,11,0.3)', color:'#f59e0b' }}>
                <AlertCircle size={14} className="flex-shrink-0"/>
                {doc.hiddenByAuthor ? 'Hidden by author' : `Document is ${doc.status}`}
              </div>
            )}

            {/* Read aloud */}
            <button onClick={() => setReaderOpen(o => !o)}
              className="btn-secondary w-full flex items-center justify-center gap-2 text-sm"
              style={readerOpen ? { borderColor:'rgba(233,30,140,0.4)', color:'var(--accent)' } : {}}>
              {readerOpen ? <VolumeX size={15}/> : <Volume2 size={15}/>}
              {readerOpen ? 'Close Reader' : '🔊 Read Aloud'}
            </button>

            <button onClick={handleBookmark}
              className="btn-secondary w-full flex items-center justify-center gap-2 text-sm"
              style={isBookmarked ? { borderColor:'rgba(233,30,140,0.4)', color:'var(--accent)' } : {}}>
              {isBookmarked ? <BookmarkCheck size={15} style={{ color:'var(--accent)' }}/> : <Bookmark size={15}/>}
              {isBookmarked ? 'Bookmarked' : 'Save to Bookmarks'}
            </button>

            <button onClick={handleShare}
              className="btn-ghost w-full flex items-center justify-center gap-2 text-sm">
              <Share2 size={14}/> Share
            </button>

            {doc.fileUrl && doc.status === 'approved' && (
              <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer"
                className="btn-ghost w-full flex items-center justify-center gap-2 text-sm">
                <ExternalLink size={14}/> Open in Browser
              </a>
            )}
          </div>

          {/* Owner/Admin management card */}
          {canManage && (
            <div className="card p-5">
              <h3 className="font-display font-semibold text-sm mb-4"
                style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
                Manage Document
              </h3>
              <div className="space-y-2">
                {/* Edit (owner only or admin) */}
                {(isOwner || isAdmin) && (
                  <button onClick={() => setEditMode(o=>!o)}
                    className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm transition-all text-left"
                    style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)', color:'var(--text-secondary)' }}
                    onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(85,99,245,0.4)'}
                    onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border-color)'}>
                    <Edit3 size={14} style={{ color:'#818cf8' }}/>
                    {editMode ? 'Cancel Edit' : 'Edit Details'}
                  </button>
                )}
                {/* Hide/Show (owner only) */}
                {isOwner && (
                  <button onClick={handleHide}
                    className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm transition-all text-left"
                    style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)', color:'var(--text-secondary)' }}
                    onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(245,158,11,0.4)'}
                    onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border-color)'}>
                    {doc.hiddenByAuthor
                      ? <><EyeIcon size={14} style={{ color:'#f59e0b' }}/> Make Visible</>
                      : <><EyeOff size={14} style={{ color:'#f59e0b' }}/> Hide from Public</>}
                  </button>
                )}
                {/* Delete */}
                {!confirmDel ? (
                  <button onClick={() => setConfirmDel(true)}
                    className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm transition-all text-left"
                    style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)', color:'var(--text-secondary)' }}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(239,68,68,0.4)'; e.currentTarget.style.color='#ef4444'}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border-color)'; e.currentTarget.style.color='var(--text-secondary)'}}>
                    <Trash2 size={14}/> Delete Document
                  </button>
                ) : (
                  <div className="p-3 rounded-xl space-y-2"
                    style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.3)' }}>
                    <p className="text-xs text-red-400 font-medium">Are you sure? This cannot be undone.</p>
                    <div className="flex gap-2">
                      <button onClick={handleDelete} disabled={deleting}
                        className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-medium text-red-400 transition-all"
                        style={{ background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.3)' }}>
                        {deleting ? <Loader2 size={12} className="animate-spin"/> : <Trash2 size={12}/>} Delete
                      </button>
                      <button onClick={() => setConfirmDel(false)}
                        className="flex-1 py-2 rounded-lg text-xs font-medium transition-all"
                        style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)', color:'var(--text-secondary)' }}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Uploader info */}
          {doc.uploadedBy && (
            <div className="card p-5">
              <h3 className="font-display font-semibold text-sm mb-4"
                style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
                Submitted By
              </h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background:'var(--gradient-accent)', boxShadow:'0 0 12px rgba(233,30,140,0.3)' }}>
                  <span className="text-white font-bold text-sm">{doc.uploadedBy.name?.charAt(0)}</span>
                </div>
                <div>
                  <p className="font-medium text-sm" style={{ color:'var(--text-primary)' }}>{doc.uploadedBy.name}</p>
                  <p className="text-xs" style={{ color:'var(--text-muted)' }}>{doc.uploadedBy.department}</p>
                </div>
              </div>
            </div>
          )}

          {/* File info */}
          <div className="card p-5">
            <h3 className="font-display font-semibold text-sm mb-4"
              style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
              File Info
            </h3>
            <dl className="space-y-2.5">
              {[
                ['Format',   fileExt + ' Document'],
                ['Language', doc.language || 'English'],
                doc.fileSize && ['Size', `${(doc.fileSize/1024/1024).toFixed(1)} MB`],
                doc.pages    && ['Pages', `${doc.pages} pages`],
                ['Version',  `v${doc.version || 1}`],
                doc.createdAt && ['Published', formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })],
              ].filter(Boolean).map(([k,v]) => (
                <div key={k} className="flex items-center justify-between">
                  <dt className="text-xs" style={{ color:'var(--text-muted)' }}>{k}</dt>
                  <dd className="text-xs font-medium" style={{ color:'var(--text-secondary)' }}>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Document Reader (floating) */}
      <DocumentReader
        title={doc.title}
        abstract={doc.abstract}
        isOpen={readerOpen}
        onClose={() => setReaderOpen(false)}
      />
    </div>
  )
}

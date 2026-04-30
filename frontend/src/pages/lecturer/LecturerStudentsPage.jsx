import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI, documentAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { TableSkeleton } from '../../components/common/Skeletons'
import {
  GraduationCap, Search, Eye, Download, ExternalLink,
  CheckCircle, Clock, XCircle, Loader2, AlertCircle, Filter,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

const STATUS_BADGE = { approved: 'badge-success', pending: 'badge-warning', rejected: 'badge-error', hidden: 'badge-info' }

export default function LecturerStudentsPage() {
  const { user } = useAuth()
  const [docs,    setDocs]    = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [status,  setStatus]  = useState('all')
  const [acting,  setActing]  = useState({})
  const [rejectModal, setRejectModal] = useState(null)
  const [rejectReason, setRejectReason] = useState('')

  const load = () => {
    setLoading(true)
    // Lecturers get dept-only submissions via /admin/lecturer/submissions
    adminAPI.getLecturerSubmissions({ limit: 100, status: status !== 'all' ? status : undefined })
      .then(r => setDocs(r.data.documents || []))
      .catch(() => toast.error('Failed to load submissions'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [status])

  const filtered = docs.filter(d =>
    !search ||
    d.title.toLowerCase().includes(search.toLowerCase()) ||
    d.authors?.some(a => a.toLowerCase().includes(search.toLowerCase())) ||
    d.uploadedBy?.name?.toLowerCase().includes(search.toLowerCase())
  )

  const counts = {
    all:      docs.length,
    approved: docs.filter(d => d.status === 'approved').length,
    pending:  docs.filter(d => d.status === 'pending').length,
    rejected: docs.filter(d => d.status === 'rejected').length,
  }

  const handleApprove = async (id) => {
    setActing(p => ({ ...p, [id]: 'a' }))
    try {
      await adminAPI.approveDoc(id)
      setDocs(p => p.map(d => d._id === id ? { ...d, status: 'approved' } : d))
      toast.success('Document approved!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve')
    } finally { setActing(p => ({ ...p, [id]: null })) }
  }

  const handleRejectSubmit = async () => {
    if (!rejectModal) return
    setActing(p => ({ ...p, [rejectModal]: 'r' }))
    try {
      await adminAPI.rejectDoc(rejectModal, rejectReason)
      setDocs(p => p.map(d => d._id === rejectModal ? { ...d, status: 'rejected', rejectionReason: rejectReason } : d))
      toast.success('Document rejected')
      setRejectModal(null); setRejectReason('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject')
    } finally { setActing(p => ({ ...p, [rejectModal]: null })) }
  }

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1"
          style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
          <GraduationCap style={{ color: 'var(--accent)' }} size={27} />
          Student Submissions
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Showing submissions from <strong style={{ color: 'var(--text-secondary)' }}>{user?.department}</strong> only
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total',    value: counts.all,      color: '#5563f5', Icon: GraduationCap },
          { label: 'Approved', value: counts.approved, color: '#10b981', Icon: CheckCircle   },
          { label: 'Pending',  value: counts.pending,  color: '#f59e0b', Icon: Clock         },
          { label: 'Rejected', value: counts.rejected, color: '#ef4444', Icon: XCircle       },
        ].map(s => (
          <div key={s.label} className="card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${s.color}18`, border: `1px solid ${s.color}28` }}>
              <s.Icon size={18} style={{ color: s.color }} />
            </div>
            <div>
              <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>{s.value}</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--text-muted)' }} />
          <input type="text" placeholder="Search by title, author, or student name…"
            value={search} onChange={e => setSearch(e.target.value)}
            className="input pl-10 text-sm" />
        </div>
        <div className="flex gap-1 p-1 rounded-xl"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}>
          {['all', 'approved', 'pending', 'rejected'].map(s => (
            <button key={s} onClick={() => setStatus(s)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
              style={{
                background: status === s ? 'var(--bg-card)' : 'transparent',
                color: status === s ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontFamily: 'Syne,sans-serif',
              }}>
              {s} ({counts[s] ?? docs.length})
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? <TableSkeleton rows={8} /> : filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <GraduationCap size={44} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
          <h3 className="font-display font-semibold text-lg mb-2"
            style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
            No submissions found
          </h3>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {search ? 'Try a different search term' : `No ${status !== 'all' ? status : ''} submissions in your department`}
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  {['Document', 'Student', 'Degree Level', 'Year', 'Status', 'Impact', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold uppercase tracking-wide whitespace-nowrap"
                      style={{ color: 'var(--text-muted)', fontFamily: 'Syne,sans-serif' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((doc, i) => (
                  <tr key={doc._id} className="transition-colors"
                    style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--border-color)' : 'none' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td className="px-4 py-3.5 max-w-xs">
                      <Link to={`/documents/${doc._id}`}
                        className="text-sm font-medium hover:underline line-clamp-2"
                        style={{ color: 'var(--text-primary)' }}>
                        {doc.title}
                      </Link>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })}
                      </p>
                      {doc.rejectionReason && (
                        <p className="text-xs mt-1 flex items-center gap-1" style={{ color: '#ef4444' }}>
                          <AlertCircle size={10} /> {doc.rejectionReason}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                        {doc.uploadedBy?.name || '—'}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {doc.authors?.slice(0, 1).join(', ')}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="badge text-xs capitalize"
                        style={{ background: 'rgba(85,99,245,0.12)', color: '#818cf8', border: '1px solid rgba(85,99,245,0.25)' }}>
                        {doc.degreeLevel || 'N/A'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{doc.year}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`badge ${STATUS_BADGE[doc.status] || 'badge-info'}`}>
                        {doc.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="text-xs flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                        <Eye size={11} /> {doc.views || 0}
                      </p>
                      <p className="text-xs flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                        <Download size={11} /> {doc.downloads || 0}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <Link to={`/documents/${doc._id}`}
                          className="p-2 rounded-lg transition-colors"
                          style={{ color: 'var(--text-muted)' }}
                          onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
                          <ExternalLink size={13} />
                        </Link>
                        {doc.status === 'pending' && (
                          <>
                            <button onClick={() => handleApprove(doc._id)}
                              disabled={!!acting[doc._id]}
                              className="p-2 rounded-lg transition-colors disabled:opacity-40"
                              style={{ color: 'var(--text-muted)' }}
                              onMouseEnter={e => e.currentTarget.style.color = '#10b981'}
                              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                              title="Approve">
                              {acting[doc._id] === 'a'
                                ? <Loader2 size={13} className="animate-spin" />
                                : <CheckCircle size={13} />}
                            </button>
                            <button onClick={() => { setRejectModal(doc._id); setRejectReason('') }}
                              disabled={!!acting[doc._id]}
                              className="p-2 rounded-lg transition-colors disabled:opacity-40"
                              style={{ color: 'var(--text-muted)' }}
                              onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                              title="Reject">
                              <XCircle size={13} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 text-xs" style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)' }}>
            Showing {filtered.length} of {docs.length} submissions in your department
          </div>
        </div>
      )}

      {/* Reject modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setRejectModal(null)} />
          <div className="relative card p-6 w-full max-w-md animate-slide-up">
            <h3 className="font-display font-bold text-lg mb-2"
              style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
              Reject Document
            </h3>
            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
              Provide feedback to help the student improve their submission.
            </p>
            <textarea rows={3} value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="Reason for rejection (recommended for student guidance)…"
              className="input resize-none mb-4" />
            <div className="flex gap-3">
              <button onClick={handleRejectSubmit}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all"
                style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.25)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.15)'}>
                {acting[rejectModal] === 'r'
                  ? <Loader2 size={14} className="animate-spin" />
                  : <XCircle size={14} />}
                Confirm Reject
              </button>
              <button onClick={() => setRejectModal(null)} className="flex-1 btn-secondary py-2.5 text-sm">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

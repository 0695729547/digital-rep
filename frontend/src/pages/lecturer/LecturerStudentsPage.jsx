import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { documentAPI } from '../../services/api'
import { TableSkeleton } from '../../components/common/Skeletons'
import {
  GraduationCap, Search, Eye, Download, ExternalLink,
  CheckCircle, Clock, XCircle, Filter,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const STATUS = { approved: 'badge-success', pending: 'badge-warning', rejected: 'badge-error' }
const DEPTS  = ['All','Computer Science & Engineering','Information Technology','Electronics & Telecommunications','Electrical Engineering','Mathematics & Statistics','Data Science & AI']

export default function LecturerStudentsPage() {
  const [docs,    setDocs]    = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [dept,    setDept]    = useState('All')
  const [status,  setStatus]  = useState('all')

  useEffect(() => {
    setLoading(true)
    const params = { limit: 100, sort: 'newest' }
    if (status !== 'all') params.status = status
    if (dept   !== 'All') params.department = dept

    documentAPI.getAll(params)
      .then(r => setDocs(r.data.documents || []))
      .catch(() => toast.error('Failed to load submissions'))
      .finally(() => setLoading(false))
  }, [status, dept])

  const filtered = docs.filter(d =>
    !search || d.title.toLowerCase().includes(search.toLowerCase()) ||
    d.authors?.some(a => a.toLowerCase().includes(search.toLowerCase()))
  )

  const counts = {
    all:      docs.length,
    approved: docs.filter(d => d.status === 'approved').length,
    pending:  docs.filter(d => d.status === 'pending').length,
    rejected: docs.filter(d => d.status === 'rejected').length,
  }

  return (
    <div className="page-container py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1" style={{ color: 'var(--text-primary)' }}>
          <GraduationCap style={{ color: 'var(--accent)' }} size={27} />
          Student Submissions
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Browse and monitor all student research submissions across departments
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label:'Total',    value: counts.all,      color:'#5563f5', icon: GraduationCap },
          { label:'Approved', value: counts.approved, color:'#10b981', icon: CheckCircle   },
          { label:'Pending',  value: counts.pending,  color:'#f59e0b', icon: Clock         },
          { label:'Rejected', value: counts.rejected, color:'#ef4444', icon: XCircle       },
        ].map(s => (
          <div key={s.label} className="card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${s.color}18`, border: `1px solid ${s.color}28` }}>
              <s.icon size={18} style={{ color: s.color }} />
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
        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input type="text" placeholder="Search by title or author…"
            value={search} onChange={e => setSearch(e.target.value)}
            className="input pl-10 text-sm" />
        </div>

        {/* Department */}
        <select value={dept} onChange={e => setDept(e.target.value)}
          className="select text-sm w-auto" style={{ minWidth: '160px' }}>
          {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>

        {/* Status tabs */}
        <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}>
          {['all','approved','pending','rejected'].map(s => (
            <button key={s} onClick={() => setStatus(s)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
              style={{
                background: status === s ? 'var(--bg-card)' : 'transparent',
                color: status === s ? 'var(--text-primary)' : 'var(--text-muted)',
                boxShadow: status === s ? 'var(--shadow-card)' : 'none',
              }}>
              {s} ({counts[s] ?? docs.length})
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? <TableSkeleton rows={8} /> : filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <GraduationCap size={44} style={{ color: 'var(--text-muted)' }} className="mx-auto mb-4" />
          <p style={{ color: 'var(--text-muted)' }}>No submissions found</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  {['Document','Authors','Department','Year','Status','Impact','Actions'].map(h => (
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
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{doc.authors?.slice(0,2).join(', ')}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{doc.department?.split(' ')[0]}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{doc.year}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`badge ${STATUS[doc.status]}`}>{doc.status}</span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex gap-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        <span className="flex items-center gap-1"><Eye size={11} />{doc.views || 0}</span>
                        <span className="flex items-center gap-1"><Download size={11} />{doc.downloads || 0}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Link to={`/documents/${doc._id}`}
                        className="p-1.5 rounded-lg transition-colors inline-flex"
                        style={{ color: 'var(--text-muted)' }}
                        onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
                        <ExternalLink size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 text-xs" style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)' }}>
            Showing {filtered.length} of {docs.length} submissions
          </div>
        </div>
      )}
    </div>
  )
}

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { documentAPI, adminAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { TableSkeleton, CardSkeleton } from '../../components/common/Skeletons'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts'
import {
  ClipboardList, FileText, Eye, Download, ExternalLink, CheckCircle,
  Clock, BarChart3, PieChart as PieIcon, TrendingUp, Calendar,
  Printer, FileDown, Award, Users, BookOpen,
} from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import toast from 'react-hot-toast'

const COLORS = ['#e91e8c','#5563f5','#10b981','#f59e0b','#0ea5e9','#8b5cf6']

const CT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl p-3 text-sm shadow-lg" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
      <p className="mb-1 text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
      {payload.map((p, i) => <p key={i} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>)}
    </div>
  )
}

// ─── Review Queue ──────────────────────────────────────────────────────────────
export function LecturerReviewsPage() {
  const [docs, setDocs]       = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    documentAPI.getAll({ status: 'pending', limit: 50, sort: 'newest' })
      .then(r => setDocs(r.data.documents || []))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1" style={{ color: 'var(--text-primary)' }}>
          <ClipboardList style={{ color: 'var(--accent)' }} size={27} /> Review Queue
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Documents pending review — {docs.length} awaiting
        </p>
      </div>

      {loading ? <TableSkeleton rows={6} /> : docs.length === 0 ? (
        <div className="card p-16 text-center">
          <CheckCircle size={44} className="text-emerald-400 mx-auto mb-4" />
          <h3 className="font-display font-semibold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>All clear!</h3>
          <p style={{ color: 'var(--text-muted)' }} className="text-sm">No documents are currently pending review</p>
        </div>
      ) : (
        <div className="space-y-4">
          {docs.map(doc => (
            <div key={doc._id} className="card p-5 flex flex-col sm:flex-row gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap gap-2 mb-2">
                  {doc.category && (
                    <span className="badge text-xs" style={{
                      background: `${doc.category.color}18`, color: doc.category.color,
                      border: `1px solid ${doc.category.color}30`
                    }}>{doc.category.icon} {doc.category.name}</span>
                  )}
                  <span className="badge-warning">Pending Review</span>
                </div>
                <Link to={`/documents/${doc._id}`}
                  className="font-display font-semibold text-base hover:underline line-clamp-2"
                  style={{ color: 'var(--text-primary)' }}>
                  {doc.title}
                </Link>
                <p className="text-sm mt-1 line-clamp-2" style={{ color: 'var(--text-muted)' }}>{doc.abstract}</p>
                <div className="flex flex-wrap gap-3 mt-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <span>{doc.authors?.join(', ')}</span>
                  <span>·</span><span>{doc.department}</span>
                  <span>·</span><span>{doc.year}</span>
                  <span>·</span>
                  <span>{formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })}</span>
                </div>
              </div>
              <div className="flex sm:flex-col gap-2 flex-shrink-0">
                <Link to={`/documents/${doc._id}`} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
                  <ExternalLink size={14} /> Review
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Lecturer Analytics ────────────────────────────────────────────────────────
export function LecturerAnalyticsPage() {
  const [stats, setStats]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [docs, setDocs]       = useState([])

  useEffect(() => {
    Promise.all([
      adminAPI.getStats().catch(() => null),
      documentAPI.getAll({ status: 'approved', limit: 100 }).catch(() => ({ data: { documents: [] } })),
    ]).then(([s, d]) => {
      setStats(s?.data?.stats || null)
      setDocs(d.data.documents || [])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="page-container py-8 space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">{Array.from({ length: 2 }).map((_, i) => <CardSkeleton key={i} />)}</div>
    </div>
  )

  // Year distribution
  const yearData = Object.entries(
    docs.reduce((acc, d) => { acc[d.year] = (acc[d.year] || 0) + 1; return acc }, {})
  ).sort(([a],[b]) => a - b).map(([year, count]) => ({ year, count }))

  // Department distribution
  const deptData = Object.entries(
    docs.reduce((acc, d) => { const k = d.department?.split(' ')[0] || 'Other'; acc[k] = (acc[k] || 0) + 1; return acc }, {})
  ).sort((a,b) => b[1]-a[1]).map(([name, value]) => ({ name, value }))

  // Top viewed
  const topViewed = [...docs].sort((a,b) => (b.views||0)-(a.views||0)).slice(0,5)

  const totalViews     = docs.reduce((s, d) => s + (d.views || 0), 0)
  const totalDownloads = docs.reduce((s, d) => s + (d.downloads || 0), 0)

  return (
    <div className="page-container py-8 space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1" style={{ color: 'var(--text-primary)' }}>
          <PieIcon style={{ color: 'var(--accent)' }} size={27} /> Research Analytics
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Insights across the entire repository</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label:'Total Papers',   value: docs.length,       color:'#5563f5', icon: FileText   },
          { label:'Total Views',    value: totalViews,        color:'#e91e8c', icon: Eye        },
          { label:'Total Downloads',value: totalDownloads,    color:'#10b981', icon: Download   },
          { label:'Departments',    value: deptData.length,   color:'#f59e0b', icon: BookOpen   },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
                <p className="text-3xl font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
                  {typeof s.value === 'number' ? s.value.toLocaleString() : s.value}
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center"
                style={{ background: `${s.color}18`, border: `1px solid ${s.color}28` }}>
                <s.icon size={20} style={{ color: s.color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Publications by year */}
        <div className="card p-6">
          <h3 className="font-display font-semibold text-base mb-5" style={{ color: 'var(--text-primary)' }}>
            Publications by Year
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={yearData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="year" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <Tooltip content={<CT />} />
              <Bar dataKey="count" name="Papers" radius={[6,6,0,0]}>
                {yearData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* By department pie */}
        <div className="card p-6">
          <h3 className="font-display font-semibold text-base mb-5" style={{ color: 'var(--text-primary)' }}>
            By Department
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={deptData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85}
                label={({ name, percent }) => percent > 0.07 ? name.slice(0,8) : ''} labelLine={false}>
                {deptData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', color: 'var(--text-primary)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top papers */}
      <div className="card p-6">
        <h3 className="font-display font-semibold text-base mb-5 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <TrendingUp size={16} style={{ color: 'var(--accent)' }} /> Most Viewed Papers
        </h3>
        <div className="space-y-3">
          {topViewed.map((doc, i) => (
            <div key={doc._id} className="flex items-center gap-4 p-3 rounded-xl transition-colors"
              style={{ background: 'var(--bg-elevated)' }}>
              <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                style={{ background: i < 3 ? 'rgba(245,158,11,0.2)' : 'var(--bg-surface)', color: i < 3 ? '#f59e0b' : 'var(--text-muted)', fontFamily: 'Syne,sans-serif' }}>
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <Link to={`/documents/${doc._id}`}
                  className="text-sm font-medium hover:underline line-clamp-1"
                  style={{ color: 'var(--text-primary)' }}>
                  {doc.title}
                </Link>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {doc.authors?.[0]} · {doc.department?.split(' ')[0]}
                </p>
              </div>
              <div className="flex gap-4 text-xs flex-shrink-0" style={{ color: 'var(--text-secondary)' }}>
                <span className="flex items-center gap-1"><Eye size={11} />{doc.views || 0}</span>
                <span className="flex items-center gap-1"><Download size={11} />{doc.downloads || 0}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Lecturer Reports ──────────────────────────────────────────────────────────
export function LecturerReportsPage() {
  const [docs, setDocs]       = useState([])
  const [loading, setLoading] = useState(true)
  const [period, setPeriod]   = useState('all')

  useEffect(() => {
    documentAPI.getAll({ status: 'approved', limit: 200 })
      .then(r => setDocs(r.data.documents || []))
      .finally(() => setLoading(false))
  }, [])

  const now = new Date()
  const filteredDocs = docs.filter(d => {
    if (period === 'all') return true
    const created = new Date(d.createdAt)
    if (period === 'month') return (now - created) < 30 * 24 * 60 * 60 * 1000
    if (period === 'quarter') return (now - created) < 90 * 24 * 60 * 60 * 1000
    if (period === 'year') return created.getFullYear() === now.getFullYear()
    return true
  })

  const totalViews     = filteredDocs.reduce((s, d) => s + (d.views || 0), 0)
  const totalDownloads = filteredDocs.reduce((s, d) => s + (d.downloads || 0), 0)
  const avgViews       = filteredDocs.length ? Math.round(totalViews / filteredDocs.length) : 0

  const handlePrint = () => window.print()

  const handleExportCSV = () => {
    const headers = ['Title','Authors','Department','Year','Category','Views','Downloads','Status','Date']
    const rows = filteredDocs.map(d => [
      `"${d.title.replace(/"/g,'""')}"`,
      `"${d.authors?.join('; ')}"`,
      `"${d.department}"`,
      d.year,
      `"${d.category?.name || ''}"`,
      d.views || 0,
      d.downloads || 0,
      d.status,
      format(new Date(d.createdAt), 'yyyy-MM-dd'),
    ].join(','))
    const csv  = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = Object.assign(document.createElement('a'), { href: url, download: `coict-report-${format(now,'yyyy-MM-dd')}.csv` })
    a.click()
    URL.revokeObjectURL(url)
    toast.success('CSV exported!')
  }

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1" style={{ color: 'var(--text-primary)' }}>
            <BarChart3 style={{ color: 'var(--accent)' }} size={27} /> Reports
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Generate and export research reports · Generated on {format(now, 'MMMM d, yyyy')}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={handlePrint} className="btn-secondary flex items-center gap-2 text-sm px-4 py-2">
            <Printer size={14} /> Print
          </button>
          <button onClick={handleExportCSV} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
            <FileDown size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* Period filter */}
      <div className="flex gap-1 p-1 rounded-xl w-fit mb-6" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}>
        {[['all','All Time'],['month','Last 30 Days'],['quarter','Last Quarter'],['year','This Year']].map(([v,l]) => (
          <button key={v} onClick={() => setPeriod(v)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              background: period === v ? 'var(--bg-card)' : 'transparent',
              color: period === v ? 'var(--text-primary)' : 'var(--text-muted)',
            }}>{l}</button>
        ))}
      </div>

      {/* Summary section */}
      <div id="report-content">
        {/* Report header */}
        <div className="card p-6 mb-6">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h2 className="font-display font-bold text-xl mb-1" style={{ color: 'var(--text-primary)' }}>
                CoICT Digital Repository — Research Report
              </h2>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Period: {period === 'all' ? 'All Time' : period === 'month' ? 'Last 30 Days' : period === 'quarter' ? 'Last Quarter' : 'This Year'} · {filteredDocs.length} documents
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Generated</p>
              <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{format(now, 'PPP')}</p>
            </div>
          </div>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label:'Papers Published', value: filteredDocs.length,   color:'#5563f5' },
            { label:'Total Views',      value: totalViews,            color:'#e91e8c' },
            { label:'Total Downloads',  value: totalDownloads,        color:'#10b981' },
            { label:'Avg Views/Paper',  value: avgViews,              color:'#f59e0b' },
          ].map(k => (
            <div key={k.label} className="card p-4 text-center">
              <p className="text-3xl font-bold mb-1" style={{ color: k.color, fontFamily: 'Syne,sans-serif' }}>
                {k.value.toLocaleString()}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{k.label}</p>
            </div>
          ))}
        </div>

        {/* Document table */}
        {loading ? <TableSkeleton rows={5} /> : (
          <div className="card overflow-hidden">
            <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
              <h3 className="font-display font-semibold" style={{ color: 'var(--text-primary)' }}>
                Document Index ({filteredDocs.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                    {['#','Title','Authors','Dept','Year','Views','Downloads'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide"
                        style={{ color: 'var(--text-muted)', fontFamily: 'Syne,sans-serif' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredDocs.slice(0, 50).map((doc, i) => (
                    <tr key={doc._id} className="transition-colors"
                      style={{ borderBottom: i < filteredDocs.length - 1 ? '1px solid var(--border-color)' : 'none' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                      <td className="px-4 py-3 max-w-xs">
                        <Link to={`/documents/${doc._id}`}
                          className="text-sm hover:underline line-clamp-2"
                          style={{ color: 'var(--text-primary)' }}>
                          {doc.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {doc.authors?.slice(0,2).join(', ')}
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {doc.department?.split(' ')[0]}
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{doc.year}</td>
                      <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{doc.views || 0}</td>
                      <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{doc.downloads || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredDocs.length > 50 && (
              <div className="px-4 py-3 text-xs text-center" style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)' }}>
                Showing 50 of {filteredDocs.length} documents. Export CSV for full data.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default LecturerReviewsPage

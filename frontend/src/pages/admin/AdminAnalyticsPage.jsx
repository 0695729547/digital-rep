import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI, documentAPI } from '../../services/api'
import { CardSkeleton, TableSkeleton } from '../../components/common/Skeletons'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid,
  AreaChart, Area, ScatterChart, Scatter, ZAxis,
} from 'recharts'
import {
  Activity, TrendingUp, Users, FileText, Eye, Download,
  BarChart3, Printer, FileDown, AlertCircle,
  Clock, CheckCircle, XCircle, Globe, Award, Zap,
} from 'lucide-react'
import { format, formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

const COLORS = ['#e91e8c','#5563f5','#10b981','#f59e0b','#0ea5e9','#8b5cf6','#ec4899','#14b8a6']

const CT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl p-3 text-sm shadow-lg" style={{ background:'var(--bg-card)', border:'1px solid var(--border-color)', color:'var(--text-primary)' }}>
      <p className="mb-1 text-xs" style={{ color:'var(--text-muted)' }}>{label}</p>
      {payload.map((p,i) => <p key={i} style={{ color:p.color }}>{p.name}: <strong>{p.value?.toLocaleString()}</strong></p>)}
    </div>
  )
}

// ─── Admin Analytics Page ──────────────────────────────────────────────────────
export function AdminAnalyticsPage() {
  const [stats, setStats]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminAPI.getStats()
      .then(r => setStats(r.data.stats))
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="page-container py-8 space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({length:8}).map((_,i)=><CardSkeleton key={i}/>)}</div>
    </div>
  )

  if (!stats) return (
    <div className="page-container py-8">
      <div className="card p-12 text-center">
        <AlertCircle size={40} className="mx-auto mb-4" style={{ color:'var(--text-muted)' }} />
        <p style={{ color:'var(--text-muted)' }}>Failed to load analytics data</p>
      </div>
    </div>
  )

  const kpis = [
    { label:'Total Documents',    value:stats.totalDocuments,       color:'#5563f5', icon:FileText,    sub:`${stats.documentsThisMonth} this month` },
    { label:'Pending Approval',   value:stats.pendingDocuments,     color:'#f59e0b', icon:Clock,       sub:'Needs review'    },
    { label:'Approved Papers',    value:stats.approvedDocuments,    color:'#10b981', icon:CheckCircle, sub:'Published'       },
    { label:'Total Users',        value:stats.totalUsers,           color:'#0ea5e9', icon:Users,       sub:`${stats.newUsersThisMonth} new`  },
    { label:'Total Views',        value:stats.totalViews,           color:'#e91e8c', icon:Eye,         sub:'All time'        },
    { label:'Total Downloads',    value:stats.totalDownloads,       color:'#8b5cf6', icon:Download,    sub:'All time'        },
    { label:'Departments',        value:stats.departmentStats?.length || 0, color:'#14b8a6', icon:Globe },
    { label:'Categories',         value:stats.categoryStats?.length || 0,  color:'#f97316', icon:Award  },
  ]

  return (
    <div className="page-container py-8 space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1" style={{ color:'var(--text-primary)' }}>
          <Activity style={{ color:'var(--accent)' }} size={27} /> System Analytics
        </h1>
        <p className="text-sm" style={{ color:'var(--text-muted)' }}>
          Comprehensive repository performance metrics
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => (
          <div key={k.label} className="stat-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs mb-1" style={{ color:'var(--text-muted)' }}>{k.label}</p>
                <p className="text-3xl font-bold" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
                  {(k.value||0).toLocaleString()}
                </p>
                {k.sub && <p className="text-xs mt-1" style={{ color:'var(--text-muted)' }}>{k.sub}</p>}
              </div>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center"
                style={{ background:`${k.color}18`, border:`1px solid ${k.color}28` }}>
                <k.icon size={20} style={{ color:k.color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 7-day activity */}
      {stats.growthData && (
        <div className="card p-6">
          <h3 className="font-display font-semibold text-base mb-5" style={{ color:'var(--text-primary)' }}>
            7-Day Activity Trend
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={stats.growthData}>
              <defs>
                <linearGradient id="gDocuments" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#e91e8c" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#e91e8c" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#5563f5" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#5563f5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="date" tick={{ fill:'var(--text-muted)', fontSize:11 }} />
              <YAxis tick={{ fill:'var(--text-muted)', fontSize:11 }} />
              <Tooltip content={<CT />} />
              <Area type="monotone" dataKey="documents" name="Documents" stroke="#e91e8c" fill="url(#gDocuments)" strokeWidth={2} />
              <Area type="monotone" dataKey="users"     name="Users"     stroke="#5563f5" fill="url(#gUsers)"     strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Dept + Category charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {stats.departmentStats?.length > 0 && (
          <div className="card p-6">
            <h3 className="font-display font-semibold text-base mb-5" style={{ color:'var(--text-primary)' }}>
              Documents by Department
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.departmentStats} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false} />
                <XAxis type="number" tick={{ fill:'var(--text-muted)', fontSize:10 }} />
                <YAxis dataKey="_id" type="category" width={120} tick={{ fill:'var(--text-secondary)', fontSize:10 }} />
                <Tooltip content={<CT />} />
                <Bar dataKey="count" name="Documents" radius={[0,6,6,0]}>
                  {stats.departmentStats.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {stats.categoryStats?.length > 0 && (
          <div className="card p-6">
            <h3 className="font-display font-semibold text-base mb-5" style={{ color:'var(--text-primary)' }}>
              Documents by Category
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={stats.categoryStats} dataKey="count" nameKey="_id.name"
                  cx="50%" cy="50%" outerRadius={90} innerRadius={35}
                  label={({ _id, percent }) => percent > 0.07 ? _id?.name?.slice(0,10) : ''}
                  labelLine={false}>
                  {stats.categoryStats.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                </Pie>
                <Tooltip
                  formatter={(v,n,p)=>[v, p.payload?._id?.name||'Unknown']}
                  contentStyle={{ background:'var(--bg-card)', border:'1px solid var(--border-color)', borderRadius:'12px', color:'var(--text-primary)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Recent activity */}
      {stats.recentActivity?.length > 0 && (
        <div className="card p-6">
          <h3 className="font-display font-semibold text-base mb-5 flex items-center gap-2" style={{ color:'var(--text-primary)' }}>
            <Zap size={16} style={{ color:'var(--accent)' }} /> Live Activity Feed
          </h3>
          <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-thin">
            {stats.recentActivity.map((a,i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl"
                style={{ background:'var(--bg-elevated)' }}>
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: a.action==='download' ? 'rgba(14,165,233,0.2)' : 'rgba(16,185,129,0.2)' }}>
                  {a.action==='download'
                    ? <Download size={13} style={{ color:'#0ea5e9' }} />
                    : <Eye     size={13} style={{ color:'#10b981' }} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color:'var(--text-primary)' }}>
                    {a.document?.title || 'Unknown document'}
                  </p>
                  <p className="text-xs" style={{ color:'var(--text-muted)' }}>
                    {a.action} · {formatDistanceToNow(new Date(a.createdAt),{addSuffix:true})}
                  </p>
                </div>
                <span className={`badge flex-shrink-0 ${a.action==='download' ? 'badge-info' : 'badge-success'}`}>
                  {a.action}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Admin Reports Page ────────────────────────────────────────────────────────
export function AdminReportsPage() {
  const [stats, setStats]   = useState(null)
  const [docs,  setDocs]    = useState([])
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('all')
  const [reportType, setReportType] = useState('overview')
  const now = new Date()

  useEffect(() => {
    Promise.all([
      adminAPI.getStats(),
      documentAPI.getAll({ limit: 500, status: 'approved' }),
    ]).then(([s, d]) => {
      setStats(s.data.stats)
      setDocs(d.data.documents || [])
    }).catch(() => toast.error('Failed to load'))
    .finally(() => setLoading(false))
  }, [])

  const filteredDocs = docs.filter(d => {
    if (period === 'all') return true
    const c = new Date(d.createdAt)
    if (period === 'month')   return (now-c) < 30*24*60*60*1000
    if (period === 'quarter') return (now-c) < 90*24*60*60*1000
    if (period === 'year')    return c.getFullYear() === now.getFullYear()
    return true
  })

  const totalViews     = filteredDocs.reduce((s,d)=>s+(d.views||0),0)
  const totalDownloads = filteredDocs.reduce((s,d)=>s+(d.downloads||0),0)

  const handleExportCSV = () => {
    const headers = ['Title','Authors','Department','Year','Category','Views','Downloads','Status','Uploaded By','Date']
    const rows = filteredDocs.map(d => [
      `"${d.title.replace(/"/g,'""')}"`,
      `"${d.authors?.join('; ')}"`,
      `"${d.department}"`,
      d.year,
      `"${d.category?.name||''}"`,
      d.views||0,
      d.downloads||0,
      d.status,
      `"${d.uploadedBy?.name||''}"`,
      format(new Date(d.createdAt),'yyyy-MM-dd'),
    ].join(','))
    const csv  = [headers.join(','),...rows].join('\n')
    const blob = new Blob([csv],{type:'text/csv'})
    const url  = URL.createObjectURL(blob)
    const a    = Object.assign(document.createElement('a'),{href:url,download:`admin-report-${format(now,'yyyy-MM-dd')}.csv`})
    a.click(); URL.revokeObjectURL(url)
    toast.success('Report exported!')
  }

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1" style={{ color:'var(--text-primary)' }}>
            <BarChart3 style={{ color:'var(--accent)' }} size={27} /> Reports Center
          </h1>
          <p className="text-sm" style={{ color:'var(--text-muted)' }}>
            Comprehensive admin reports · {format(now,'MMMM d, yyyy')}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={()=>window.print()} className="btn-secondary flex items-center gap-2 text-sm px-4 py-2">
            <Printer size={14} /> Print
          </button>
          <button onClick={handleExportCSV} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
            <FileDown size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 mb-6">
        {/* Period */}
        <div className="flex gap-1 p-1 rounded-xl" style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)' }}>
          {[['all','All Time'],['month','30 Days'],['quarter','Quarter'],['year','This Year']].map(([v,l])=>(
            <button key={v} onClick={()=>setPeriod(v)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{ background:period===v?'var(--bg-card)':'transparent', color:period===v?'var(--text-primary)':'var(--text-muted)' }}>
              {l}
            </button>
          ))}
        </div>
        {/* Report type */}
        <div className="flex gap-1 p-1 rounded-xl" style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)' }}>
          {[['overview','Overview'],['documents','Documents'],['users','Users']].map(([v,l])=>(
            <button key={v} onClick={()=>setReportType(v)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{ background:reportType===v?'var(--bg-card)':'transparent', color:reportType===v?'var(--text-primary)':'var(--text-muted)' }}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({length:8}).map((_,i)=><CardSkeleton key={i}/>)}</div>
      ) : (
        <>
          {/* Summary KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {[
              { label:'Papers',      value:filteredDocs.length,       color:'#5563f5' },
              { label:'Total Users', value:stats?.totalUsers||0,      color:'#0ea5e9' },
              { label:'Views',       value:totalViews,                color:'#e91e8c' },
              { label:'Downloads',   value:totalDownloads,            color:'#10b981' },
            ].map(k=>(
              <div key={k.label} className="card p-4 text-center">
                <p className="text-3xl font-bold mb-1" style={{ color:k.color, fontFamily:'Syne,sans-serif' }}>
                  {k.value.toLocaleString()}
                </p>
                <p className="text-xs" style={{ color:'var(--text-muted)' }}>{k.label}</p>
              </div>
            ))}
          </div>

          {/* Documents table */}
          {(reportType==='overview'||reportType==='documents') && (
            <div className="card overflow-hidden mb-6">
              <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom:'1px solid var(--border-color)' }}>
                <h3 className="font-display font-semibold" style={{ color:'var(--text-primary)' }}>
                  Document Report ({filteredDocs.length})
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ borderBottom:'1px solid var(--border-color)' }}>
                      {['#','Title','Authors','Dept','Year','Views','Downloads','Status'].map(h=>(
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide whitespace-nowrap"
                          style={{ color:'var(--text-muted)', fontFamily:'Syne,sans-serif' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDocs.slice(0,30).map((doc,i)=>(
                      <tr key={doc._id} className="transition-colors"
                        style={{ borderBottom:i<filteredDocs.length-1?'1px solid var(--border-color)':'none' }}
                        onMouseEnter={e=>e.currentTarget.style.background='var(--bg-elevated)'}
                        onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                        <td className="px-4 py-3 text-xs" style={{ color:'var(--text-muted)' }}>{i+1}</td>
                        <td className="px-4 py-3 max-w-xs">
                          <Link to={`/documents/${doc._id}`}
                            className="text-sm hover:underline line-clamp-1"
                            style={{ color:'var(--text-primary)' }}>{doc.title}</Link>
                        </td>
                        <td className="px-4 py-3 text-xs" style={{ color:'var(--text-secondary)' }}>{doc.authors?.slice(0,2).join(', ')}</td>
                        <td className="px-4 py-3 text-xs" style={{ color:'var(--text-secondary)' }}>{doc.department?.split(' ')[0]}</td>
                        <td className="px-4 py-3 text-xs" style={{ color:'var(--text-secondary)' }}>{doc.year}</td>
                        <td className="px-4 py-3 text-xs" style={{ color:'var(--text-secondary)' }}>{doc.views||0}</td>
                        <td className="px-4 py-3 text-xs" style={{ color:'var(--text-secondary)' }}>{doc.downloads||0}</td>
                        <td className="px-4 py-3">
                          <span className={`badge ${doc.status==='approved'?'badge-success':doc.status==='pending'?'badge-warning':'badge-error'}`}>
                            {doc.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filteredDocs.length>30 && (
                <div className="px-4 py-3 text-xs text-center" style={{ color:'var(--text-muted)', borderTop:'1px solid var(--border-color)' }}>
                  Showing 30 of {filteredDocs.length}. Export CSV for full data.
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default AdminAnalyticsPage

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI, documentAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { TableSkeleton, CardSkeleton } from '../../components/common/Skeletons'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, CartesianGrid,
} from 'recharts'
import {
  ClipboardList, FileText, Eye, Download, ExternalLink,
  CheckCircle, Clock, XCircle, Loader2, BarChart3, PieChart as PieIcon,
  TrendingUp, FileDown, Printer, AlertCircle,
} from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import toast from 'react-hot-toast'

const COLORS = ['#e91e8c','#5563f5','#10b981','#f59e0b','#0ea5e9','#8b5cf6']
const CT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl p-3 text-sm" style={{ background:'var(--bg-card)', border:'1px solid var(--border-color)', color:'var(--text-primary)' }}>
      <p className="mb-1 text-xs" style={{ color:'var(--text-muted)' }}>{label}</p>
      {payload.map((p,i) => <p key={i} style={{ color:p.color }}>{p.name}: <strong>{p.value?.toLocaleString()}</strong></p>)}
    </div>
  )
}

/* ── Review Queue ────────────────────────────────────────────────────────── */
export function LecturerReviewsPage() {
  const { user } = useAuth()
  const [docs,    setDocs]    = useState([])
  const [loading, setLoading] = useState(true)
  const [acting,  setActing]  = useState({})
  const [rejectModal,  setRejectModal]  = useState(null)
  const [rejectReason, setRejectReason] = useState('')

  useEffect(() => {
    adminAPI.getLecturerSubmissions({ limit: 50, status: 'pending' })
      .then(r => setDocs(r.data.documents || []))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }, [])

  const handleApprove = async (id) => {
    setActing(p => ({ ...p, [id]: 'a' }))
    try {
      await adminAPI.approveDoc(id)
      setDocs(p => p.filter(d => d._id !== id))
      toast.success('Document approved and published!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve')
    } finally { setActing(p => ({ ...p, [id]: null })) }
  }

  const handleRejectSubmit = async () => {
    if (!rejectModal) return
    setActing(p => ({ ...p, [rejectModal]: 'r' }))
    try {
      await adminAPI.rejectDoc(rejectModal, rejectReason)
      setDocs(p => p.filter(d => d._id !== rejectModal))
      toast.success('Document rejected — student will be notified')
      setRejectModal(null); setRejectReason('')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setActing(p => ({ ...p, [rejectModal]: null })) }
  }

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1"
          style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
          <ClipboardList style={{ color:'var(--accent)' }} size={27} /> Review Queue
        </h1>
        <p className="text-sm" style={{ color:'var(--text-muted)' }}>
          Pending submissions from <strong style={{ color:'var(--text-secondary)' }}>{user?.department}</strong> · {docs.length} awaiting review
        </p>
      </div>

      {loading ? <div className="space-y-4">{Array.from({length:3}).map((_,i)=><CardSkeleton key={i}/>)}</div>
      : docs.length === 0 ? (
        <div className="card p-16 text-center">
          <CheckCircle size={44} className="text-emerald-400 mx-auto mb-4" />
          <h3 className="font-display font-semibold text-lg mb-2" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
            All clear!
          </h3>
          <p className="text-sm" style={{ color:'var(--text-secondary)' }}>No pending submissions in your department</p>
        </div>
      ) : (
        <div className="space-y-4">
          {docs.map(doc => (
            <div key={doc._id} className="card p-5 flex flex-col sm:flex-row gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap gap-2 mb-2">
                  {doc.category && (
                    <span className="badge text-xs"
                      style={{ background:`${doc.category.color}18`, color:doc.category.color, border:`1px solid ${doc.category.color}30` }}>
                      {doc.category.icon} {doc.category.name}
                    </span>
                  )}
                  {doc.degreeLevel && (
                    <span className="badge text-xs"
                      style={{ background:'rgba(85,99,245,0.12)', color:'#818cf8', border:'1px solid rgba(85,99,245,0.25)' }}>
                      🎓 {doc.degreeLevel}
                    </span>
                  )}
                  <span className="badge-warning">Pending Review</span>
                </div>
                <Link to={`/documents/${doc._id}`}
                  className="font-display font-semibold text-base hover:underline line-clamp-2 block mb-2"
                  style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
                  {doc.title}
                </Link>
                <p className="text-sm line-clamp-2 mb-3" style={{ color:'var(--text-secondary)' }}>
                  {doc.abstract}
                </p>
                <div className="flex flex-wrap gap-3 text-xs" style={{ color:'var(--text-secondary)' }}>
                  <span>👤 {doc.uploadedBy?.name || doc.authors?.join(', ')}</span>
                  <span>·</span><span>{doc.year}</span>
                  {doc.supervisor && <><span>·</span><span>Supervisor: {doc.supervisor}</span></>}
                  <span>·</span>
                  <span>{formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })}</span>
                </div>
              </div>
              <div className="flex sm:flex-col gap-2 flex-shrink-0">
                <Link to={`/documents/${doc._id}`}
                  className="btn-secondary flex items-center gap-2 text-sm px-4 py-2">
                  <Eye size={14} /> Review
                </Link>
                <button onClick={() => handleApprove(doc._id)}
                  disabled={!!acting[doc._id]}
                  className="flex items-center gap-2 text-sm px-4 py-2 rounded-xl font-medium transition-all disabled:opacity-50"
                  style={{ background:'rgba(16,185,129,0.15)', color:'#10b981', border:'1px solid rgba(16,185,129,0.3)' }}>
                  {acting[doc._id]==='a' ? <Loader2 size={14} className="animate-spin"/> : <CheckCircle size={14}/>}
                  Approve
                </button>
                <button onClick={() => { setRejectModal(doc._id); setRejectReason('') }}
                  disabled={!!acting[doc._id]}
                  className="flex items-center gap-2 text-sm px-4 py-2 rounded-xl font-medium transition-all disabled:opacity-50"
                  style={{ background:'rgba(239,68,68,0.1)', color:'#ef4444', border:'1px solid rgba(239,68,68,0.25)' }}>
                  <XCircle size={14}/> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={()=>setRejectModal(null)}/>
          <div className="relative card p-6 w-full max-w-md animate-slide-up">
            <h3 className="font-display font-bold text-lg mb-2" style={{color:'var(--text-primary)',fontFamily:'Syne,sans-serif'}}>Reject Submission</h3>
            <p className="text-sm mb-4" style={{color:'var(--text-secondary)'}}>Provide constructive feedback so the student can improve and resubmit.</p>
            <textarea rows={4} value={rejectReason} onChange={e=>setRejectReason(e.target.value)}
              placeholder="e.g. The abstract needs more detail. The methodology section is incomplete. Please refer to…"
              className="input resize-none mb-4"/>
            <div className="flex gap-3">
              <button onClick={handleRejectSubmit}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium"
                style={{background:'rgba(239,68,68,0.15)',color:'#ef4444',border:'1px solid rgba(239,68,68,0.3)'}}>
                {acting[rejectModal]==='r'?<Loader2 size={14} className="animate-spin"/>:<XCircle size={14}/>} Confirm Reject
              </button>
              <button onClick={()=>setRejectModal(null)} className="flex-1 btn-secondary py-2.5 text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ── Lecturer Analytics ──────────────────────────────────────────────────── */
export function LecturerAnalyticsPage() {
  const { user } = useAuth()
  const [docs,    setDocs]    = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    documentAPI.getAll({ department: user?.department, limit: 200, status: 'approved' })
      .then(r => setDocs(r.data.documents || []))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }, [])

  const totalViews     = docs.reduce((s,d)=>s+(d.views||0),0)
  const totalDownloads = docs.reduce((s,d)=>s+(d.downloads||0),0)

  const yearData = Object.entries(
    docs.reduce((a,d)=>{a[d.year]=(a[d.year]||0)+1;return a},{})
  ).sort(([a],[b])=>a-b).map(([year,count])=>({year,count}))

  const levelData = Object.entries(
    docs.reduce((a,d)=>{const k=d.degreeLevel||'other';a[k]=(a[k]||0)+1;return a},{})
  ).map(([name,value])=>({name,value}))

  const topDocs = [...docs].sort((a,b)=>(b.views||0)-(a.views||0)).slice(0,5)

  if (loading) return (
    <div className="page-container py-8 space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({length:4}).map((_,i)=><CardSkeleton key={i}/>)}</div>
    </div>
  )

  return (
    <div className="page-container py-8 space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1" style={{color:'var(--text-primary)',fontFamily:'Syne,sans-serif'}}>
          <PieIcon style={{color:'var(--accent)'}} size={27}/> Research Analytics
        </h1>
        <p className="text-sm" style={{color:'var(--text-muted)'}}>
          Research insights for <strong style={{color:'var(--text-secondary)'}}>{user?.department}</strong>
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {label:'Dept Papers',    value:docs.length,       color:'#5563f5', Icon:FileText},
          {label:'Total Views',    value:totalViews,         color:'#e91e8c', Icon:Eye},
          {label:'Total Downloads',value:totalDownloads,     color:'#10b981', Icon:Download},
          {label:'Avg Views/Paper',value:docs.length?Math.round(totalViews/docs.length):0, color:'#f59e0b', Icon:TrendingUp},
        ].map(s=>(
          <div key={s.label} className="stat-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs mb-1" style={{color:'var(--text-muted)'}}>{s.label}</p>
                <p className="text-3xl font-bold" style={{color:'var(--text-primary)',fontFamily:'Syne,sans-serif'}}>{s.value.toLocaleString()}</p>
              </div>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{background:`${s.color}18`,border:`1px solid ${s.color}28`}}>
                <s.Icon size={20} style={{color:s.color}}/>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-display font-semibold text-base mb-5" style={{color:'var(--text-primary)',fontFamily:'Syne,sans-serif'}}>Publications by Year</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={yearData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)"/>
              <XAxis dataKey="year" tick={{fill:'var(--text-muted)',fontSize:11}}/>
              <YAxis tick={{fill:'var(--text-muted)',fontSize:11}}/>
              <Tooltip content={<CT/>}/>
              <Bar dataKey="count" name="Papers" radius={[6,6,0,0]}>
                {yearData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-6">
          <h3 className="font-display font-semibold text-base mb-5" style={{color:'var(--text-primary)',fontFamily:'Syne,sans-serif'}}>By Degree Level</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={levelData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={30}
                label={({name,percent})=>percent>0.07?name.slice(0,8):''} labelLine={false}>
                {levelData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
              </Pie>
              <Tooltip contentStyle={{background:'var(--bg-card)',border:'1px solid var(--border-color)',borderRadius:'12px',color:'var(--text-primary)'}}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {topDocs.length>0&&(
        <div className="card p-6">
          <h3 className="font-display font-semibold text-base mb-5 flex items-center gap-2" style={{color:'var(--text-primary)',fontFamily:'Syne,sans-serif'}}>
            <TrendingUp size={16} style={{color:'var(--accent)'}}/> Most Viewed in Your Department
          </h3>
          <div className="space-y-3">
            {topDocs.map((doc,i)=>(
              <div key={doc._id} className="flex items-center gap-4 p-3 rounded-xl" style={{background:'var(--bg-elevated)'}}>
                <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={{background:i<3?'rgba(245,158,11,0.2)':'var(--bg-surface)',color:i<3?'#f59e0b':'var(--text-muted)',fontFamily:'Syne,sans-serif'}}>
                  {i+1}
                </span>
                <div className="flex-1 min-w-0">
                  <Link to={`/documents/${doc._id}`} className="text-sm font-medium hover:underline line-clamp-1" style={{color:'var(--text-primary)'}}>{doc.title}</Link>
                  <p className="text-xs" style={{color:'var(--text-muted)'}}>{doc.authors?.[0]} · {doc.degreeLevel}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs flex items-center gap-1" style={{color:'var(--text-secondary)'}}><Eye size={10}/>{doc.views||0}</p>
                  <p className="text-xs flex items-center gap-1" style={{color:'var(--text-muted)'}}><Download size={10}/>{doc.downloads||0}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/* ── Lecturer Reports ─────────────────────────────────────────────────────── */
export function LecturerReportsPage() {
  const { user } = useAuth()
  const [docs,    setDocs]    = useState([])
  const [loading, setLoading] = useState(true)
  const [period,  setPeriod]  = useState('all')
  const now = new Date()

  useEffect(() => {
    documentAPI.getAll({ department: user?.department, limit: 500 })
      .then(r => setDocs(r.data.documents || []))
      .finally(() => setLoading(false))
  }, [])

  const filtered = docs.filter(d => {
    if (period === 'all') return true
    const c = new Date(d.createdAt)
    if (period === 'month')   return (now-c) < 30*24*60*60*1000
    if (period === 'quarter') return (now-c) < 90*24*60*60*1000
    if (period === 'year')    return c.getFullYear() === now.getFullYear()
    return true
  })

  const exportCSV = () => {
    const headers = ['Title','Authors','Degree Level','Year','Status','Views','Downloads','Supervisor','Date']
    const rows = filtered.map(d=>[
      `"${d.title.replace(/"/g,'""')}"`,
      `"${d.authors?.join('; ')}"`,
      d.degreeLevel||'',
      d.year,
      d.status,
      d.views||0,
      d.downloads||0,
      `"${d.supervisor||''}"`,
      format(new Date(d.createdAt),'yyyy-MM-dd'),
    ].join(','))
    const csv  = [headers.join(','),...rows].join('\n')
    const blob = new Blob([csv],{type:'text/csv'})
    const url  = URL.createObjectURL(blob)
    const a    = Object.assign(document.createElement('a'),{href:url,download:`dept-report-${format(now,'yyyy-MM-dd')}.csv`})
    a.click(); URL.revokeObjectURL(url)
    toast.success('CSV exported!')
  }

  const totalViews     = filtered.reduce((s,d)=>s+(d.views||0),0)
  const totalDownloads = filtered.reduce((s,d)=>s+(d.downloads||0),0)
  const approved       = filtered.filter(d=>d.status==='approved').length

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1" style={{color:'var(--text-primary)',fontFamily:'Syne,sans-serif'}}>
            <BarChart3 style={{color:'var(--accent)'}} size={27}/> Department Reports
          </h1>
          <p className="text-sm" style={{color:'var(--text-muted)'}}>
            <strong style={{color:'var(--text-secondary)'}}>{user?.department}</strong> · Generated {format(now,'MMMM d, yyyy')}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={()=>window.print()} className="btn-secondary flex items-center gap-2 text-sm px-4 py-2">
            <Printer size={14}/> Print
          </button>
          <button onClick={exportCSV} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
            <FileDown size={14}/> Export CSV
          </button>
        </div>
      </div>

      <div className="flex gap-1 p-1 rounded-xl w-fit mb-6" style={{background:'var(--bg-elevated)',border:'1px solid var(--border-color)'}}>
        {[['all','All Time'],['month','30 Days'],['quarter','Quarter'],['year','This Year']].map(([v,l])=>(
          <button key={v} onClick={()=>setPeriod(v)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
            style={{background:period===v?'var(--bg-card)':'transparent',color:period===v?'var(--text-primary)':'var(--text-secondary)',fontFamily:'Syne,sans-serif'}}>
            {l}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          {label:'Papers',    value:filtered.length, color:'#5563f5'},
          {label:'Approved',  value:approved,         color:'#10b981'},
          {label:'Views',     value:totalViews,       color:'#e91e8c'},
          {label:'Downloads', value:totalDownloads,   color:'#0ea5e9'},
        ].map(k=>(
          <div key={k.label} className="card p-4 text-center">
            <p className="text-3xl font-bold mb-1" style={{color:k.color,fontFamily:'Syne,sans-serif'}}>{k.value.toLocaleString()}</p>
            <p className="text-xs" style={{color:'var(--text-muted)'}}>{k.label}</p>
          </div>
        ))}
      </div>

      {loading ? <TableSkeleton rows={6}/> : (
        <div className="card overflow-hidden">
          <div className="px-5 py-4 flex items-center justify-between" style={{borderBottom:'1px solid var(--border-color)'}}>
            <h3 className="font-display font-semibold" style={{color:'var(--text-primary)',fontFamily:'Syne,sans-serif'}}>
              Document Index ({filtered.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{borderBottom:'1px solid var(--border-color)'}}>
                  {['#','Title','Authors','Degree','Year','Status','Views','Downloads'].map(h=>(
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide whitespace-nowrap"
                      style={{color:'var(--text-muted)',fontFamily:'Syne,sans-serif'}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0,50).map((doc,i)=>(
                  <tr key={doc._id} className="transition-colors"
                    style={{borderBottom:i<filtered.length-1?'1px solid var(--border-color)':'none'}}
                    onMouseEnter={e=>e.currentTarget.style.background='var(--bg-elevated)'}
                    onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                    <td className="px-4 py-3 text-xs" style={{color:'var(--text-muted)'}}>{i+1}</td>
                    <td className="px-4 py-3 max-w-xs">
                      <Link to={`/documents/${doc._id}`} className="text-sm hover:underline line-clamp-1" style={{color:'var(--text-primary)'}}>{doc.title}</Link>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{color:'var(--text-secondary)'}}>{doc.authors?.slice(0,2).join(', ')}</td>
                    <td className="px-4 py-3 text-xs capitalize" style={{color:'var(--text-secondary)'}}>{doc.degreeLevel||'—'}</td>
                    <td className="px-4 py-3 text-xs" style={{color:'var(--text-secondary)'}}>{doc.year}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${doc.status==='approved'?'badge-success':doc.status==='pending'?'badge-warning':'badge-error'}`}>{doc.status}</span>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{color:'var(--text-secondary)'}}>{doc.views||0}</td>
                    <td className="px-4 py-3 text-xs" style={{color:'var(--text-secondary)'}}>{doc.downloads||0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length>50&&(
            <div className="px-4 py-3 text-xs text-center" style={{color:'var(--text-muted)',borderTop:'1px solid var(--border-color)'}}>
              Showing 50 of {filtered.length}. Export CSV for complete data.
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default LecturerReviewsPage

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI } from '../../services/api'
import { StatCardSkeleton, TableSkeleton } from '../../components/common/Skeletons'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, PieChart, Pie, Cell,
  AreaChart, Area,
} from 'recharts'
import { FileText, Users, Eye, Download, Clock, CheckCircle, TrendingUp, ArrowRight, BarChart3, Shield, Activity } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

const COLORS = ['#e91e8c','#5563f5','#10b981','#f59e0b','#0ea5e9','#8b5cf6']

const CT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl p-3 text-sm shadow-lg" style={{ background:'var(--bg-card)', border:'1px solid var(--border-color)', color:'var(--text-primary)' }}>
      <p className="mb-1 text-xs" style={{ color:'var(--text-muted)' }}>{label}</p>
      {payload.map((p,i)=><p key={i} style={{color:p.color}}>{p.name}: <strong>{p.value?.toLocaleString()}</strong></p>)}
    </div>
  )
}

const StatCard = ({ label, value, icon:Icon, color, sub }) => (
  <div className="stat-card overflow-hidden">
    <div className="absolute -right-4 -top-4 w-20 h-20 rounded-full opacity-10 pointer-events-none" style={{ background: color }} />
    <div className="flex items-start justify-between relative">
      <div>
        <p className="text-xs mb-1" style={{ color:'var(--text-muted)' }}>{label}</p>
        <p className="text-3xl font-bold" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </p>
        {sub && <p className="text-xs mt-1" style={{ color:'var(--text-muted)' }}>{sub}</p>}
      </div>
      <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background:`${color}18`, border:`1px solid ${color}28` }}>
        <Icon size={20} style={{ color }} />
      </div>
    </div>
  </div>
)

export default function AdminDashboardPage() {
  const [stats, setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [approving, setApproving] = useState({})

  useEffect(() => {
    adminAPI.getStats()
      .then(r => setStats(r.data.stats))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false))
  }, [])

  const handleApprove = async (id) => {
    setApproving(p => ({...p, [id]: true}))
    try {
      await adminAPI.approveDoc(id)
      setStats(p => ({ ...p, pendingDocuments: p.pendingDocuments - 1, approvedDocuments: p.approvedDocuments + 1 }))
      toast.success('Document approved!')
    } catch { toast.error('Failed') }
    finally { setApproving(p => ({...p, [id]: false})) }
  }

  return (
    <div className="page-container py-8 space-y-8 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
            <Shield style={{ color:'var(--accent)' }} size={27} /> Admin Dashboard
          </h1>
          <p className="text-sm" style={{ color:'var(--text-muted)' }}>System overview and management</p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/documents" className="btn-secondary text-sm flex items-center gap-2 px-4 py-2">
            <FileText size={14} /> Documents
          </Link>
          <Link to="/admin/users" className="btn-secondary text-sm flex items-center gap-2 px-4 py-2">
            <Users size={14} /> Users
          </Link>
        </div>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({length:8}).map((_,i)=><StatCardSkeleton key={i}/>)}</div>
      ) : stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Documents" value={stats.totalDocuments}  color="#5563f5" icon={FileText}     sub={`${stats.documentsThisMonth} this month`} />
          <StatCard label="Pending Review"  value={stats.pendingDocuments} color="#f59e0b" icon={Clock}        sub="Needs approval" />
          <StatCard label="Total Users"     value={stats.totalUsers}       color="#10b981" icon={Users}        sub={`${stats.newUsersThisMonth} new`} />
          <StatCard label="Total Views"     value={stats.totalViews}       color="#e91e8c" icon={Eye}          sub="All documents" />
          <StatCard label="Approved"        value={stats.approvedDocuments} color="#10b981" icon={CheckCircle} />
          <StatCard label="Downloads"       value={stats.totalDownloads}   color="#0ea5e9" icon={Download} />
          <StatCard label="Departments"     value={stats.departmentStats?.length||0} color="#8b5cf6" icon={BarChart3} />
          <StatCard label="Categories"      value={stats.categoryStats?.length||0}  color="#f59e0b" icon={TrendingUp} />
        </div>
      )}

      {/* Charts */}
      {!loading && stats && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card p-6">
            <h3 className="font-display font-semibold text-base mb-5" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
              7-Day Activity
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={stats.growthData}>
                <defs>
                  <linearGradient id="gD" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#e91e8c" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#e91e8c" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gU" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#5563f5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#5563f5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)"/>
                <XAxis dataKey="date" tick={{fill:'var(--text-muted)',fontSize:11}}/>
                <YAxis tick={{fill:'var(--text-muted)',fontSize:11}}/>
                <Tooltip content={<CT/>}/>
                <Area type="monotone" dataKey="documents" name="Documents" stroke="#e91e8c" fill="url(#gD)" strokeWidth={2}/>
                <Area type="monotone" dataKey="users"     name="Users"     stroke="#5563f5" fill="url(#gU)" strokeWidth={2}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-6">
            <h3 className="font-display font-semibold text-base mb-5" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>By Category</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={stats.categoryStats} dataKey="count" cx="50%" cy="50%" outerRadius={80} innerRadius={30}
                  label={({_id,percent})=>percent>0.06?_id?.name?.slice(0,8):''} labelLine={false}>
                  {stats.categoryStats.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Pie>
                <Tooltip formatter={(v,n,p)=>[v,p.payload?._id?.name||'Unknown']}
                  contentStyle={{background:'var(--bg-card)',border:'1px solid var(--border-color)',borderRadius:'12px',color:'var(--text-primary)'}}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Department bar */}
      {!loading && stats?.departmentStats?.length > 0 && (
        <div className="card p-6">
          <h3 className="font-display font-semibold text-base mb-5" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>By Department</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.departmentStats} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false}/>
              <XAxis type="number" tick={{fill:'var(--text-muted)',fontSize:10}}/>
              <YAxis dataKey="_id" type="category" width={170} tick={{fill:'var(--text-secondary)',fontSize:10}}/>
              <Tooltip content={<CT/>}/>
              <Bar dataKey="count" name="Documents" radius={[0,6,6,0]}>
                {stats.departmentStats.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Bottom row */}
      {!loading && stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {stats.topDocuments?.length > 0 && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display font-semibold text-base flex items-center gap-2" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
                  <TrendingUp size={15} style={{ color:'var(--accent)' }}/> Top Documents
                </h3>
                <Link to="/search?sort=views" className="flex items-center gap-1 text-xs transition-colors hover:opacity-80" style={{ color:'var(--text-secondary)' }}>
                  View all <ArrowRight size={11}/>
                </Link>
              </div>
              <div className="space-y-2">
                {stats.topDocuments.map((doc,i)=>(
                  <Link key={doc._id} to={`/documents/${doc._id}`}
                    className="flex items-center gap-3 p-3 rounded-xl transition-colors group"
                    style={{ background:'var(--bg-elevated)' }}>
                    <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{ background:i===0?'rgba(245,158,11,0.2)':'var(--bg-surface)', color:i===0?'#f59e0b':'var(--text-muted)', fontFamily:'Syne,sans-serif' }}>
                      {i+1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate transition-colors" style={{ color:'var(--text-primary)' }}>{doc.title}</p>
                      <p className="text-xs truncate" style={{ color:'var(--text-muted)' }}>{doc.authors?.[0]}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs flex items-center gap-1" style={{ color:'var(--text-secondary)' }}><Eye size={10}/>{doc.views?.toLocaleString()}</p>
                      <p className="text-xs flex items-center gap-1" style={{ color:'var(--text-muted)' }}><Download size={10}/>{doc.downloads?.toLocaleString()}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {stats.recentActivity?.length > 0 && (
            <div className="card p-6">
              <h3 className="font-display font-semibold text-base mb-5 flex items-center gap-2" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
                <Activity size={15} style={{ color:'var(--accent)' }}/> Recent Activity
              </h3>
              <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-thin">
                {stats.recentActivity.map((a,i)=>(
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background:'var(--bg-elevated)' }}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background:a.action==='download'?'rgba(14,165,233,0.15)':'rgba(16,185,129,0.15)' }}>
                      {a.action==='download'
                        ? <Download size={12} style={{ color:'#0ea5e9' }}/>
                        : <Eye      size={12} style={{ color:'#10b981' }}/>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color:'var(--text-primary)' }}>{a.document?.title||'Unknown'}</p>
                      <p className="text-xs" style={{ color:'var(--text-muted)' }}>{a.action} · {formatDistanceToNow(new Date(a.createdAt),{addSuffix:true})}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

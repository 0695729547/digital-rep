import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { documentAPI, bookmarkAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { CardSkeleton } from '../../components/common/Skeletons'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, Cell,
} from 'recharts'
import {
  FileText, Eye, Download, Bookmark, TrendingUp,
  Award, Clock, Target, Star, ArrowRight, ChevronUp, ChevronDown,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const T = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl p-3 text-sm shadow-lg" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
      <p className="mb-1 text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
      {payload.map((p, i) => <p key={i} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>)}
    </div>
  )
}

const StatCard = ({ icon: Icon, label, value, sub, color, trend }) => (
  <div className="stat-card">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{label}</p>
        <p className="text-3xl font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>{value}</p>
        {sub && <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
      </div>
      <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `${color}18`, border: `1px solid ${color}28` }}>
        <Icon size={20} style={{ color }} />
      </div>
    </div>
    {trend !== undefined && (
      <div className="flex items-center gap-1 mt-3 text-xs">
        {trend >= 0
          ? <ChevronUp size={13} className="text-emerald-400" />
          : <ChevronDown size={13} className="text-red-400" />}
        <span style={{ color: trend >= 0 ? '#10b981' : '#ef4444' }}>{Math.abs(trend)}% this month</span>
      </div>
    )}
  </div>
)

export default function MyStatsPage() {
  const { user } = useAuth()
  const [uploads,   setUploads]   = useState([])
  const [bookmarks, setBookmarks] = useState([])
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([
      documentAPI.getMyUploads({ limit: 50 }),
      bookmarkAPI.getAll({ limit: 50 }),
    ]).then(([u, b]) => {
      setUploads(u.data.documents || [])
      setBookmarks(b.data.documents || [])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="page-container py-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
    </div>
  )

  const totalViews     = uploads.reduce((s, d) => s + (d.views || 0), 0)
  const totalDownloads = uploads.reduce((s, d) => s + (d.downloads || 0), 0)
  const approved       = uploads.filter(d => d.status === 'approved').length
  const pending        = uploads.filter(d => d.status === 'pending').length

  // Bar data: views per doc
  const barData = uploads.filter(d => d.status === 'approved').slice(0, 8).map(d => ({
    name: d.title.slice(0, 20) + (d.title.length > 20 ? '…' : ''),
    views: d.views || 0,
    downloads: d.downloads || 0,
  }))

  // Radar: skills/coverage
  const departments = [...new Set(uploads.map(d => d.department).filter(Boolean))]
  const radarData = [
    { subject: 'Publications', value: Math.min(uploads.length * 10, 100) },
    { subject: 'Views', value: Math.min(totalViews / 5, 100) },
    { subject: 'Downloads', value: Math.min(totalDownloads / 3, 100) },
    { subject: 'Diversity', value: Math.min(departments.length * 20, 100) },
    { subject: 'Bookmarks', value: Math.min(bookmarks.length * 5, 100) },
    { subject: 'Approved', value: uploads.length ? Math.round((approved / uploads.length) * 100) : 0 },
  ]

  return (
    <div className="page-container py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl mb-1" style={{ color: 'var(--text-primary)' }}>
          My Statistics
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Overview of your research activity and impact
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FileText}   label="Total Papers"   value={uploads.length}         color="#5563f5" trend={12} />
        <StatCard icon={Eye}        label="Total Views"    value={totalViews}              color="#e91e8c" trend={8}  />
        <StatCard icon={Download}   label="Downloads"      value={totalDownloads}          color="#10b981" trend={5}  />
        <StatCard icon={Bookmark}   label="Saved Papers"   value={bookmarks.length}        color="#f59e0b" />
        <StatCard icon={Award}      label="Approved"       value={approved}  sub="Published" color="#10b981" />
        <StatCard icon={Clock}      label="Pending"        value={pending}   sub="Under review" color="#f59e0b" />
        <StatCard icon={Target}     label="Approval Rate"  value={uploads.length ? `${Math.round((approved/uploads.length)*100)}%` : '—'} color="#0ea5e9" />
        <StatCard icon={Star}       label="Avg Views/Doc"  value={uploads.length ? Math.round(totalViews / uploads.length) : 0} color="#8b5cf6" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Views & downloads bar */}
        <div className="card p-6">
          <h3 className="font-display font-semibold text-base mb-5" style={{ color: 'var(--text-primary)' }}>
            Views & Downloads by Paper
          </h3>
          {barData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 gap-3">
              <FileText size={36} style={{ color: 'var(--text-muted)' }} />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No published papers yet</p>
              <Link to="/upload" className="btn-primary text-sm">Upload your first paper</Link>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                <Tooltip content={<T />} />
                <Bar dataKey="views"     name="Views"     fill="#5563f5" radius={[4,4,0,0]} />
                <Bar dataKey="downloads" name="Downloads" fill="#e91e8c" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Radar */}
        <div className="card p-6">
          <h3 className="font-display font-semibold text-base mb-5" style={{ color: 'var(--text-primary)' }}>
            Research Profile
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="var(--border-color)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 9 }} />
              <Radar name="Score" dataKey="value" stroke="#e91e8c" fill="#e91e8c" fillOpacity={0.25} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top performing papers */}
      {uploads.filter(d => d.status === 'approved').length > 0 && (
        <div className="card p-6">
          <h3 className="font-display font-semibold text-base mb-5" style={{ color: 'var(--text-primary)' }}>
            Top Performing Papers
          </h3>
          <div className="space-y-3">
            {uploads.filter(d => d.status === 'approved').sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5).map((doc, i) => (
              <div key={doc._id} className="flex items-center gap-4 p-3 rounded-xl transition-colors"
                style={{ background: 'var(--bg-elevated)' }}>
                <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={{ background: i === 0 ? 'rgba(245,158,11,0.2)' : 'var(--bg-surface)', color: i === 0 ? '#f59e0b' : 'var(--text-muted)', fontFamily: 'Syne,sans-serif' }}>
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <Link to={`/documents/${doc._id}`} className="text-sm font-medium hover:underline line-clamp-1"
                    style={{ color: 'var(--text-primary)' }}>
                    {doc.title}
                  </Link>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })}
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
      )}
    </div>
  )
}

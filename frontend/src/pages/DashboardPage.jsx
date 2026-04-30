import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { documentAPI, analyticsAPI, bookmarkAPI, adminAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import DocumentCard from '../components/documents/DocumentCard'
import { CardSkeleton } from '../components/common/Skeletons'
import {
  TrendingUp, BookOpen, Upload, Search, ArrowRight, Flame,
  Sparkles, FileText, Hash, Shield, GraduationCap, BarChart3,
  Eye, Download, Clock, CheckCircle, Users, Star, Activity,
  BookMarked, ChevronRight, Zap,
  User, UserPlus, Info   // ✅ ADD THESE
} from 'lucide-react'
import toast from 'react-hot-toast'

/* ── Stat Card ───────────────────────────────────────────────────────────── */
const StatCard = ({ label, value, icon: Icon, color, note, linkTo }) => {
  const content = (
    <div className="stat-card overflow-hidden group transition-all hover:border-opacity-30"
      onMouseEnter={e => e.currentTarget.style.borderColor = `${color}35`}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}>
      <div className="absolute -right-4 -top-4 w-20 h-20 rounded-full opacity-10 pointer-events-none"
        style={{ background: color }} />
      <div className="flex items-start justify-between relative">
        <div>
          <p className="text-xs mb-1 font-medium" style={{ color: 'var(--text-muted)' }}>{label}</p>
          <p className="text-3xl font-bold leading-none" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
            {typeof value === 'number' ? value.toLocaleString() : value ?? '—'}
          </p>
          {note && <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>{note}</p>}
        </div>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${color}18`, border: `1px solid ${color}28` }}>
          <Icon size={22} style={{ color }} />
        </div>
      </div>
    </div>
  )
  return linkTo ? <Link to={linkTo} className="block">{content}</Link> : content
}

/* ── Section header ──────────────────────────────────────────────────────── */
const SectionHead = ({ icon: Icon, title, linkTo, linkLabel }) => (
  <div className="flex items-center justify-between mb-5">
    <h2 className="font-display font-bold text-xl flex items-center gap-2"
      style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
      <Icon size={18} style={{ color: 'var(--accent)' }} />
      {title}
    </h2>
    {linkTo && (
      <Link to={linkTo}
        className="flex items-center gap-1.5 text-sm font-medium transition-opacity hover:opacity-70"
        style={{ color: 'var(--text-secondary)' }}>
        {linkLabel ?? 'See all'} <ArrowRight size={13} />
      </Link>
    )}
  </div>
)

/* ── Guest hero banner ──────────────────────────────────────────── */
const GuestHero = ({ navigate }) => (
  <div
    className="relative rounded-2xl overflow-hidden p-8 sm:p-10"
    style={{
      background: 'var(--gradient-mesh)',
      border: '1px solid var(--border-color)',
    }}
  >
    {/* Background accents */}
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        background:
          'radial-gradient(circle at 20% 60%, rgba(59,130,246,0.1) 0%, transparent 60%)',
      }}
    />
    <div
      className="absolute right-8 top-8 w-40 h-40 rounded-full animate-float hidden xl:block"
      style={{
        background: 'rgba(59,130,246,0.06)',
        border: '1px solid rgba(59,130,246,0.1)',
      }}
    />

    <div className="relative">
      {/* Badge */}
      <div className="flex items-center gap-2 mb-2">
        <span
          className="badge"
          style={{
            background: 'rgba(59,130,246,0.15)',
            color: '#3b82f6',
            border: '1px solid rgba(59,130,246,0.3)',
          }}
        >
          <User size={11} /> Guest Access
        </span>
      </div>

      {/* Heading */}
      <h1
        className="font-display font-bold text-3xl sm:text-4xl mb-3"
        style={{
          color: 'var(--text-primary)',
          fontFamily: 'Syne,sans-serif',
        }}
      >
        Welcome! 👋
      </h1>

      {/* Description */}
      <p
        className="text-sm leading-relaxed max-w-lg mb-7"
        style={{ color: 'var(--text-secondary)' }}
      >
        Explore research papers, browse topics, and see what others are working on.
        To interact more—like uploading your own work or tracking progress—you’ll
        need to create an account.
        <br /><br />
        For more details about how this repository works, visit the Help section.
      </p>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => navigate('/search')}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <Search size={14} /> Browse Research
        </button>

        <button
          onClick={e => { e.stopPropagation(); logout(); }}
          className="btn-secondary flex items-center gap-2 text-sm"
        >
          <UserPlus size={14} /> Create Account
        </button>

        <button
          onClick={() => navigate('/help')}
          className="btn-secondary flex items-center gap-2 text-sm"
        >
          <Info size={14} /> Help & Guide
        </button>
      </div>
    </div>
  </div>
);

/* ── Role-specific hero banners ──────────────────────────────────────────── */
const StudentHero  = ({ firstName, navigate }) => (
  <div className="relative rounded-2xl overflow-hidden p-8 sm:p-10"
    style={{ background: 'var(--gradient-mesh)', border: '1px solid var(--border-color)' }}>
    <div className="absolute inset-0 pointer-events-none"
      style={{ background: 'radial-gradient(circle at 20% 60%, rgba(16,185,129,0.1) 0%, transparent 60%)' }} />
    <div className="absolute right-8 top-8 w-40 h-40 rounded-full animate-float hidden xl:block"
      style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.1)' }} />
    <div className="relative">
      <div className="flex items-center gap-2 mb-2">
        <span className="badge" style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)' }}>
          <GraduationCap size={11} /> Student Portal
        </span>
      </div>
      <h1 className="font-display font-bold text-3xl sm:text-4xl mb-3"
        style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
        Hello, <span className="gradient-text">{firstName}</span>! 👋
      </h1>
      <p className="text-sm leading-relaxed max-w-lg mb-7" style={{ color: 'var(--text-secondary)' }}>
        Upload your research, discover papers from your peers, and track how your work impacts the community.
      </p>
      <div className="flex flex-wrap gap-3">
        <button onClick={() => navigate('/search')}  className="btn-primary  flex items-center gap-2 text-sm"><Search size={14} /> Discover Research</button>
        <button onClick={() => navigate('/upload')}  className="btn-secondary flex items-center gap-2 text-sm"><Upload size={14} /> Upload Paper</button>
        <button onClick={() => navigate('/my-stats')} className="btn-secondary flex items-center gap-2 text-sm"><TrendingUp size={14} /> My Stats</button>
      </div>
    </div>
  </div>
)

const LecturerHero = ({ firstName, navigate, pendingCount }) => (
  <div className="relative rounded-2xl overflow-hidden p-8 sm:p-10"
    style={{ background: 'var(--gradient-mesh)', border: '1px solid var(--border-color)' }}>
    <div className="absolute inset-0 pointer-events-none"
      style={{ background: 'radial-gradient(circle at 20% 60%, rgba(14,165,233,0.1) 0%, transparent 60%)' }} />
    <div className="relative">
      <div className="flex items-center gap-2 mb-2">
        <span className="badge" style={{ background: 'rgba(14,165,233,0.15)', color: '#0ea5e9', border: '1px solid rgba(14,165,233,0.3)' }}>
          <BookMarked size={11} /> Lecturer Portal
        </span>
        {pendingCount > 0 && (
          <span className="badge-warning">{pendingCount} pending review</span>
        )}
      </div>
      <h1 className="font-display font-bold text-3xl sm:text-4xl mb-3"
        style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
        Welcome, <span className="gradient-text">{firstName}</span>
      </h1>
      <p className="text-sm leading-relaxed max-w-lg mb-7" style={{ color: 'var(--text-secondary)' }}>
        Supervise student research, analyse publication trends, and generate reports on academic output across your department.
      </p>
      <div className="flex flex-wrap gap-3">
        <button onClick={() => navigate('/lecturer/students')}  className="btn-primary  flex items-center gap-2 text-sm"><GraduationCap size={14} /> Student Submissions</button>
        <button onClick={() => navigate('/lecturer/reviews')}   className="btn-secondary flex items-center gap-2 text-sm"><Clock size={14} /> Review Queue {pendingCount > 0 && `(${pendingCount})`}</button>
        <button onClick={() => navigate('/lecturer/analytics')} className="btn-secondary flex items-center gap-2 text-sm"><BarChart3 size={14} /> Analytics</button>
      </div>
    </div>
  </div>
)

const AdminHero    = ({ firstName, navigate, pendingCount, totalUsers }) => (
  <div className="relative rounded-2xl overflow-hidden p-8 sm:p-10"
    style={{ background: 'var(--gradient-mesh)', border: '1px solid var(--border-color)' }}>
    <div className="absolute inset-0 pointer-events-none"
      style={{ background: 'radial-gradient(circle at 20% 60%, rgba(233,30,140,0.12) 0%, transparent 60%)' }} />
    <div className="relative">
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        <span className="badge-accent"><Shield size={11} /> Admin Portal</span>
        {pendingCount > 0 && <span className="badge-warning">{pendingCount} awaiting approval</span>}
      </div>
      <h1 className="font-display font-bold text-3xl sm:text-4xl mb-3"
        style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
        Admin Console, <span className="gradient-text">{firstName}</span>
      </h1>
      <p className="text-sm leading-relaxed max-w-lg mb-7" style={{ color: 'var(--text-secondary)' }}>
        Full system control — manage users, approve research, monitor analytics, and generate comprehensive reports.
      </p>
      <div className="flex flex-wrap gap-3">
        <button onClick={() => navigate('/admin')}             className="btn-primary  flex items-center gap-2 text-sm"><Activity size={14} /> Admin Dashboard</button>
        <button onClick={() => navigate('/admin/documents')}   className="btn-secondary flex items-center gap-2 text-sm"><Clock size={14} /> Pending ({pendingCount})</button>
        <button onClick={() => navigate('/admin/users')}       className="btn-secondary flex items-center gap-2 text-sm"><Users size={14} /> Users ({totalUsers})</button>
        <button onClick={() => navigate('/admin/analytics')}   className="btn-secondary flex items-center gap-2 text-sm"><BarChart3 size={14} /> Analytics</button>
      </div>
    </div>
  </div>
)

/* ══════════════════════════════════════════════════════════════════════════
   MAIN DASHBOARD
   ══════════════════════════════════════════════════════════════════════════ */
export default function DashboardPage() {
  const { user, logout } = useAuth()
  const navigate  = useNavigate()
  const role = user?.role || 'guest'
  const firstName = user?.name || 'there'

  /* Shared state */
  const [trending,        setTrending]        = useState([])
  const [recommended,     setRecommended]     = useState([])
  const [trendingTopics,  setTrendingTopics]  = useState([])
  const [bookmarkedIds,   setBookmarkedIds]   = useState(new Set())

  /* Admin/lecturer-specific state */
  const [adminStats,      setAdminStats]      = useState(null)
  const [myUploads,       setMyUploads]       = useState([])

  /* Loading states */
  const [loadTrend,  setLoadTrend]  = useState(true)
  const [loadRec,    setLoadRec]    = useState(true)
  const [loadTopics, setLoadTopics] = useState(true)
  const [loadAdmin,  setLoadAdmin]  = useState(role !== 'student')
  const [loadMine,   setLoadMine]   = useState(true)

useEffect(() => {
  // Always safe for all users (including guest)
  documentAPI.getTrending()
    .then(r => setTrending(r.data.documents || []))
    .finally(() => setLoadTrend(false))

  documentAPI.getRecommendations()
    .then(r => setRecommended(r.data.recommendations || []))
    .finally(() => setLoadRec(false))

  analyticsAPI.getTrendingTopics()
    .then(r => setTrendingTopics((r.data.trending || []).slice(0, 16)))
    .finally(() => setLoadTopics(false))

  // ❌ STOP HERE for guests
  if (!user || !user.role) {
    setLoadAdmin(false)
    setLoadMine(false)
    return
  }

  // ✅ AUTHENTICATED USERS ONLY BELOW

  bookmarkAPI.getAll({ limit: 500 })
    .then(r => setBookmarkedIds(new Set(r.data.documents?.map(d => d._id) || [])))
    .catch(() => {})

  documentAPI.getMyUploads({ limit: 5 })
    .then(r => setMyUploads(r.data.documents || []))
    .finally(() => setLoadMine(false))

  // ✅ ADMIN / LECTURER ONLY
  if (user.role === 'admin' || user.role === 'lecturer') {
    adminAPI.getStats()
      .then(r => setAdminStats(r.data.stats))
      .catch(() => {})
      .finally(() => setLoadAdmin(false))
  } else {
    setLoadAdmin(false)
  }

}, [user])

  const handleBookmark = async (docId) => {
    try {
      const res = await bookmarkAPI.toggle(docId)
      setBookmarkedIds(prev => {
        const next = new Set(prev)
        res.data.bookmarked ? next.add(docId) : next.delete(docId)
        return next
      })
      toast.success(res.data.message)
    } catch { toast.error('Failed to update bookmark') }
  }

  const pendingCount = adminStats?.pendingDocuments ?? 0
  const totalUsers   = adminStats?.totalUsers ?? 0

  /* ── My recent uploads quick strip ─────────────────────── */
  const MyRecentUploads = () => (
    myUploads.length > 0 ? (
      <section>
        <SectionHead icon={FileText} title="My Recent Submissions" linkTo="/my-uploads" linkLabel="All submissions" />
        <div className="space-y-2">
          {myUploads.slice(0, 4).map(doc => {
            const statusBg = { approved: 'rgba(16,185,129,0.12)', pending: 'rgba(245,158,11,0.12)', rejected: 'rgba(239,68,68,0.12)' }
            const statusColor = { approved: '#10b981', pending: '#f59e0b', rejected: '#ef4444' }
            return (
              <Link key={doc._id} to={`/documents/${doc._id}`}
                className="flex items-center gap-4 p-4 rounded-xl transition-all"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(233,30,140,0.25)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'var(--bg-elevated)' }}>
                  <FileText size={15} style={{ color: 'var(--text-muted)' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-1" style={{ color: 'var(--text-primary)' }}>{doc.title}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {doc.year} · <Eye size={9} className="inline mr-0.5" />{doc.views || 0} · <Download size={9} className="inline mr-0.5" />{doc.downloads || 0}
                  </p>
                </div>
                <span className="badge flex-shrink-0 text-xs"
                  style={{ background: statusBg[doc.status], color: statusColor[doc.status], border: `1px solid ${statusColor[doc.status]}30` }}>
                  {doc.status}
                </span>
              </Link>
            )
          })}
        </div>
      </section>
    ) : null
  )


  /* ── GUEST DASHBOARD ─────────────────────────────────── */
if (role === 'guest') {
  return (
    <div className="page-container py-8 space-y-10 animate-fade-in">
      <GuestHero navigate={navigate} />

      {/* Optional: show limited browsing content */}
      <section>
        <SectionHead
          icon={Flame}
          title="Trending Research"
          linkTo="/search"
          linkLabel="Explore all"
        />

        {loadTrend ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : trending.length === 0 ? (
          <EmptyCard
            message="No research available yet."
            cta="Browse Papers"
            to="/search"
            icon={FileText}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trending.slice(0, 3).map(doc => (
              <DocumentCard key={doc._id} document={doc} />
            ))}
          </div>
        )}
      </section>

      <TrendingTopicsSection
        topics={trendingTopics}
        loading={loadTopics}
        navigate={navigate}
      />
    </div>
  )
}

  /* ── STUDENT DASHBOARD ─────────────────────────────────── */
  if (role === 'student') {
    const myApproved  = myUploads.filter(d => d.status === 'approved').length
    const totalViews  = myUploads.reduce((s, d) => s + (d.views || 0), 0)
    const totalDl     = myUploads.reduce((s, d) => s + (d.downloads || 0), 0)

    return (
      <div className="page-container py-8 space-y-10 animate-fade-in">
        <StudentHero firstName={firstName} navigate={navigate} />

        {/* Stats */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="My Papers"      value={myUploads.length}   icon={FileText}   color="#5563f5" note="Submitted"     linkTo="/my-uploads" />
          <StatCard label="Total Views"    value={totalViews}          icon={Eye}        color="#e91e8c" note="On my papers"                        />
          <StatCard label="Downloads"      value={totalDl}             icon={Download}   color="#10b981" note="All time"                            />
          <StatCard label="Bookmarks"      value={bookmarkedIds.size}  icon={Star}       color="#f59e0b" note="Saved papers"  linkTo="/bookmarks"  />
        </div>

        <MyRecentUploads />

        <section>
          <SectionHead icon={Flame} title="Trending Research" linkTo="/search?sort=views" linkLabel="All trending" />
          {loadTrend ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({length:6}).map((_,i)=><CardSkeleton key={i}/>)}</div>
          ) : trending.length === 0 ? (
            <EmptyCard message="No published papers yet." cta="Upload your first paper" to="/upload" icon={FileText} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {trending.map(doc => <DocumentCard key={doc._id} document={doc} onBookmark={handleBookmark} isBookmarked={bookmarkedIds.has(doc._id)} />)}
            </div>
          )}
        </section>

        <section>
          <SectionHead icon={Sparkles} title="Recommended for You" linkTo="/search" linkLabel="Explore all" />
          {loadRec ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({length:3}).map((_,i)=><CardSkeleton key={i}/>)}</div>
          ) : recommended.length === 0 ? (
            <EmptyCard message="Browse some papers to get personalised recommendations." cta="Start Exploring" to="/search" icon={Sparkles} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommended.slice(0,6).map(doc => <DocumentCard key={doc._id} document={doc} onBookmark={handleBookmark} isBookmarked={bookmarkedIds.has(doc._id)} />)}
            </div>
          )}
        </section>

        <TrendingTopicsSection topics={trendingTopics} loading={loadTopics} navigate={navigate} />
      </div>
    )
  }

  /* ── LECTURER DASHBOARD ────────────────────────────────── */
  if (role === 'lecturer') {
    return (
      <div className="page-container py-8 space-y-10 animate-fade-in">
        <LecturerHero firstName={firstName} navigate={navigate} pendingCount={pendingCount} />

        {/* Stats */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="Total Papers"    value={adminStats?.totalDocuments}   icon={FileText}    color="#5563f5" note="In repository"     linkTo="/search"              />
          <StatCard label="Pending Review"  value={adminStats?.pendingDocuments} icon={Clock}       color="#f59e0b" note="Needs review"       linkTo="/lecturer/reviews"    />
          <StatCard label="Total Views"     value={adminStats?.totalViews}       icon={Eye}         color="#e91e8c" note="Across all papers"                                />
          <StatCard label="Total Downloads" value={adminStats?.totalDownloads}   icon={Download}    color="#10b981" note="All time"                                         />
          <StatCard label="My Publications" value={myUploads.filter(d=>d.status==='approved').length} icon={BookMarked} color="#0ea5e9" note="Approved"    linkTo="/my-uploads" />
          <StatCard label="My Total Views"  value={myUploads.reduce((s,d)=>s+(d.views||0),0)} icon={TrendingUp} color="#8b5cf6" note="On my papers"                   />
          <StatCard label="Saved Papers"    value={bookmarkedIds.size}           icon={Star}        color="#f59e0b" note="Bookmarked"         linkTo="/bookmarks"           />
          <StatCard label="Active Users"    value={adminStats?.totalUsers}       icon={Users}       color="#14b8a6" note="Registered"                                      />
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { to:'/lecturer/students',  icon:GraduationCap, color:'#10b981', title:'Student Submissions',  desc:'Browse all student research submissions by department and status' },
            { to:'/lecturer/reviews',   icon:Clock,         color:'#f59e0b', title:'Review Queue',         desc:`${pendingCount} document${pendingCount!==1?'s':''} pending review — check and provide feedback` },
            { to:'/lecturer/analytics', icon:BarChart3,     color:'#0ea5e9', title:'Research Analytics',   desc:'View publication trends, department stats, and top papers' },
            { to:'/lecturer/reports',   icon:FileText,      color:'#8b5cf6', title:'Generate Reports',     desc:'Export CSV reports with custom date ranges for any time period' },
            { to:'/search',             icon:Search,        color:'#5563f5', title:'Discover Research',    desc:'Search the full repository with advanced filters and keyword search' },
            { to:'/upload',             icon:Upload,        color:'#e91e8c', title:'Publish Your Work',    desc:'Upload your latest research paper or journal article' },
          ].map(card => (
            <Link key={card.to} to={card.to}
              className="card-hover p-5 flex items-start gap-4"
              style={{ cursor: 'pointer' }}>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${card.color}18`, border: `1px solid ${card.color}28` }}>
                <card.icon size={20} style={{ color: card.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display font-semibold text-sm mb-1" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>{card.title}</p>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{card.desc}</p>
              </div>
              <ChevronRight size={16} className="flex-shrink-0 mt-0.5" style={{ color: 'var(--text-muted)' }} />
            </Link>
          ))}
        </div>

        <MyRecentUploads />

        <section>
          <SectionHead icon={Flame} title="Trending Research" linkTo="/search?sort=views" />
          {loadTrend ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({length:3}).map((_,i)=><CardSkeleton key={i}/>)}</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {trending.slice(0,3).map(doc => <DocumentCard key={doc._id} document={doc} onBookmark={handleBookmark} isBookmarked={bookmarkedIds.has(doc._id)} />)}
            </div>
          )}
        </section>

        <TrendingTopicsSection topics={trendingTopics} loading={loadTopics} navigate={navigate} />
      </div>
    )
  }

  /* ── ADMIN DASHBOARD ───────────────────────────────────── */
  return (
    <div className="page-container py-8 space-y-10 animate-fade-in">
      <AdminHero firstName={firstName} navigate={navigate} pendingCount={pendingCount} totalUsers={totalUsers} />

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total Documents"  value={adminStats?.totalDocuments}    icon={FileText}    color="#5563f5" note={`${adminStats?.documentsThisMonth??0} this month`} linkTo="/admin/documents" />
        <StatCard label="Pending Approval" value={adminStats?.pendingDocuments}  icon={Clock}       color="#f59e0b" note="Needs action"         linkTo="/admin/documents"    />
        <StatCard label="Registered Users" value={adminStats?.totalUsers}        icon={Users}       color="#10b981" note={`${adminStats?.newUsersThisMonth??0} new`}         linkTo="/admin/users"    />
        <StatCard label="Total Views"      value={adminStats?.totalViews}        icon={Eye}         color="#e91e8c" note="All documents"                                      />
        <StatCard label="Approved Papers"  value={adminStats?.approvedDocuments} icon={CheckCircle} color="#10b981" note="Published"                                         />
        <StatCard label="Total Downloads"  value={adminStats?.totalDownloads}    icon={Download}    color="#0ea5e9" note="All time"                                           />
        <StatCard label="Departments"      value={adminStats?.departmentStats?.length} icon={BookOpen} color="#8b5cf6" note="Active"                                         />
        <StatCard label="Categories"       value={adminStats?.categoryStats?.length}   icon={Zap}     color="#f59e0b" note="Document types"      linkTo="/admin/categories"  />
      </div>

      {/* Admin quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { to:'/admin/documents',   icon:Clock,        color:'#f59e0b', title:'Document Queue',     desc:`${pendingCount} pending — approve or reject with feedback` },
          { to:'/admin/users',       icon:Users,        color:'#0ea5e9', title:'User Management',    desc:`${totalUsers} registered users — manage roles and access` },
          { to:'/admin/analytics',   icon:Activity,     color:'#e91e8c', title:'System Analytics',   desc:'Live activity feed, trend charts, and KPI overview' },
          { to:'/admin/reports',     icon:BarChart3,    color:'#5563f5', title:'Reports Center',     desc:'Generate and export detailed reports in CSV format' },
          { to:'/admin/categories',  icon:FileText,     color:'#8b5cf6', title:'Categories',         desc:'Manage document categories with custom icons and colours' },
          { to:'/search',            icon:Search,       color:'#10b981', title:'Browse Repository',  desc:'Search and discover all approved research documents' },
        ].map(card => (
          <Link key={card.to} to={card.to} className="card-hover p-5 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${card.color}18`, border: `1px solid ${card.color}28` }}>
              <card.icon size={20} style={{ color: card.color }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display font-semibold text-sm mb-1" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>{card.title}</p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{card.desc}</p>
            </div>
            <ChevronRight size={16} className="flex-shrink-0 mt-0.5" style={{ color: 'var(--text-muted)' }} />
          </Link>
        ))}
      </div>

      {/* Recent activity */}
      {adminStats?.recentActivity?.length > 0 && (
        <section>
          <SectionHead icon={Activity} title="Recent Activity" linkTo="/admin/analytics" linkLabel="Full analytics" />
          <div className="card overflow-hidden">
            {adminStats.recentActivity.slice(0, 6).map((a, i, arr) => (
              <div key={i} className="flex items-center gap-4 px-5 py-3.5 transition-colors"
                style={{ borderBottom: i < arr.length - 1 ? '1px solid var(--border-color)' : 'none' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: a.action === 'download' ? 'rgba(14,165,233,0.15)' : 'rgba(16,185,129,0.15)' }}>
                  {a.action === 'download'
                    ? <Download size={13} style={{ color: '#0ea5e9' }} />
                    : <Eye      size={13} style={{ color: '#10b981' }} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                    {a.document?.title || 'Unknown document'}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {a.action} · {a.user?.name || 'Anonymous'}
                  </p>
                </div>
                <span className={`badge flex-shrink-0 ${a.action === 'download' ? 'badge-info' : 'badge-success'}`}>{a.action}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionHead icon={Flame} title="Trending Research" linkTo="/search?sort=views" />
        {loadTrend ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({length:3}).map((_,i)=><CardSkeleton key={i}/>)}</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trending.slice(0,3).map(doc => <DocumentCard key={doc._id} document={doc} />)}
          </div>
        )}
      </section>

      <TrendingTopicsSection topics={trendingTopics} loading={loadTopics} navigate={navigate} />
    </div>
  )
}

/* ── Shared components ───────────────────────────────────────────────────── */
function TrendingTopicsSection({ topics, loading, navigate }) {
  if (loading || topics.length === 0) return null
  return (
    <section>
      <h2 className="font-display font-bold text-xl flex items-center gap-2 mb-5"
        style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
        <Hash size={18} style={{ color: 'var(--accent)' }} /> Trending Topics
      </h2>
      <div className="flex flex-wrap gap-2">
        {topics.map(({ keyword, count }) => (
          <button key={keyword}
            onClick={() => navigate(`/search?keyword=${encodeURIComponent(keyword)}`)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(233,30,140,0.35)'; e.currentTarget.style.color = 'var(--text-primary)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-color)';   e.currentTarget.style.color = 'var(--text-secondary)' }}>
            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--accent)' }} />
            {keyword}
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>({count})</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function EmptyCard({ message, cta, to, icon: Icon }) {
  return (
    <div className="card p-14 text-center">
      {Icon && <Icon size={40} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />}
      <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>{message}</p>
      {to && <Link to={to} className="btn-primary inline-flex items-center gap-2 text-sm">{cta}</Link>}
    </div>
  )
}

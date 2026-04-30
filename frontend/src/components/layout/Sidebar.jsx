import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import {
  LayoutDashboard, Search, Upload, Bookmark, User, FileText,
  LogOut, BookOpen, Users, FolderOpen, BarChart3, GraduationCap,
  ClipboardList, BookMarked, TrendingUp, PieChart, Shield, Tag,
  Activity, Sun, Moon, ChevronRight, Bell, HelpCircle, Settings,
  LogIn,
} from 'lucide-react'

const NavItem = ({ to, icon: Icon, label, badge, end: endProp }) => (
  <NavLink to={to} end={endProp}
    className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
    {({ isActive }) => (
      <>
        <Icon size={16} className="flex-shrink-0"
          style={{ color: isActive ? 'var(--accent)' : 'var(--text-muted)' }} />
        <span className="flex-1 truncate">{label}</span>
        {badge > 0 && (
          <span className="ml-auto flex-shrink-0 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center"
            style={{ background: 'var(--accent)' }}>
            {badge > 9 ? '9+' : badge}
          </span>
        )}
      </>
    )}
  </NavLink>
)

const SL = ({ label }) => (
  <p className="px-3 pt-5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em]"
    style={{ color: 'var(--text-muted)', fontFamily: 'Syne,sans-serif' }}>
    {label}
  </p>
)

/* ── Role-specific nav trees ──────────────────────────────────────────────── */
const GuestNav = () => (<>
  <SL label="Browse" />
  <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" end />
  <NavItem to="/search"    icon={Search}          label="Discover Research" />
  <SL label="Info" />
  <NavItem to="/help"      icon={HelpCircle}      label="Help & FAQ" />
</>)

const StudentNav  = ({ u }) => (<>
  <SL label="Explore" />
  <NavItem to="/dashboard"  icon={LayoutDashboard} label="Dashboard" end />
  <NavItem to="/search"     icon={Search}          label="Discover Research" />
  <SL label="My Library" />
  <NavItem to="/upload"     icon={Upload}          label="Upload Paper" />
  <NavItem to="/my-uploads" icon={FileText}        label="My Submissions" />
  <NavItem to="/bookmarks"  icon={Bookmark}        label="Saved Papers" />
  <SL label="Insights" />
  <NavItem to="/my-stats"   icon={TrendingUp}      label="My Statistics" />
  <SL label="Account" />
  <NavItem to="/profile"    icon={User}            label="Profile" badge={u} />
  <NavItem to="/settings"   icon={Settings}        label="Settings" />
  <NavItem to="/help"       icon={HelpCircle}      label="Help & FAQ" />
</>)

const LecturerNav = ({ u }) => (<>
  <SL label="Overview" />
  <NavItem to="/dashboard"          icon={LayoutDashboard} label="Dashboard" end />
  <NavItem to="/search"             icon={Search}          label="Discover Research" />
  <SL label="Research" />
  <NavItem to="/upload"             icon={Upload}          label="Publish Paper" />
  <NavItem to="/my-uploads"         icon={FileText}        label="My Publications" />
  <NavItem to="/bookmarks"          icon={Bookmark}        label="Saved Papers" />
  <SL label="Supervision" />
  <NavItem to="/lecturer/students"  icon={GraduationCap}   label="Student Submissions" />
  <NavItem to="/lecturer/reviews"   icon={ClipboardList}   label="Review Queue" />
  <SL label="Analytics" />
  <NavItem to="/lecturer/analytics" icon={PieChart}        label="Research Analytics" />
  <NavItem to="/lecturer/reports"   icon={BarChart3}       label="Reports" />
  <SL label="Account" />
  <NavItem to="/profile"            icon={User}            label="Profile" badge={u} />
  <NavItem to="/settings"           icon={Settings}        label="Settings" />
  <NavItem to="/help"               icon={HelpCircle}      label="Help & FAQ" />
</>)

const AdminNav    = ({ u }) => (<>
  <SL label="Overview" />
  <NavItem to="/dashboard"           icon={LayoutDashboard} label="Dashboard" end />
  <NavItem to="/search"              icon={Search}          label="Repository" />
  <SL label="Administration" />
  <NavItem to="/admin"               icon={Shield}          label="Admin Dashboard" end />
  <NavItem to="/admin/documents"     icon={FolderOpen}      label="Document Queue" />
  <NavItem to="/admin/users"         icon={Users}           label="User Management" />
  <NavItem to="/admin/categories"    icon={Tag}             label="Categories" />
  <SL label="Analytics & Reports" />
  <NavItem to="/admin/analytics"     icon={Activity}        label="System Analytics" />
  <NavItem to="/admin/reports"       icon={BarChart3}       label="Reports Center" />
  <SL label="My Work" />
  <NavItem to="/upload"              icon={Upload}          label="Upload Paper" />
  <NavItem to="/my-uploads"          icon={FileText}        label="My Submissions" />
  <NavItem to="/bookmarks"           icon={Bookmark}        label="Saved Papers" />
  <SL label="Account" />
  <NavItem to="/profile"             icon={User}            label="Profile" badge={u} />
  <NavItem to="/settings"            icon={Settings}        label="Settings" />
  <NavItem to="/help"                icon={HelpCircle}      label="Help & FAQ" />
</>)

/* ── Role metadata ────────────────────────────────────────────────────────── */
const ROLE_META = {
  student:  { color:'#10b981', bg:'rgba(16,185,129,0.12)', border:'rgba(16,185,129,0.25)', Icon:GraduationCap, portal:'Student Portal'  },
  lecturer: { color:'#0ea5e9', bg:'rgba(14,165,233,0.12)', border:'rgba(14,165,233,0.25)', Icon:BookMarked,    portal:'Lecturer Portal' },
  admin:    { color:'#e91e8c', bg:'rgba(233,30,140,0.12)', border:'rgba(233,30,140,0.25)', Icon:Shield,        portal:'Admin Portal'    },
  guest:    { color:'#8b5cf6', bg:'rgba(139,92,246,0.12)', border:'rgba(139,92,246,0.25)', Icon:Users,         portal:'Guest Access'    },
}


/* ── Sidebar ──────────────────────────────────────────────────────────────── */
export default function Sidebar() {
  const { user, logout, unreadCount } = useAuth()
  const { theme, toggleTheme }        = useTheme()
  const navigate = useNavigate()
  const role = user?.role || 'guest'
  const meta = ROLE_META[role] || ROLE_META.guest

  return (
    <div className="flex flex-col h-full overflow-hidden sidebar-bg">
      {/* Logo + theme toggle */}
      <div className="px-4 py-4 flex-shrink-0"
        style={{ borderBottom: '1px solid var(--border-color)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background:'linear-gradient(135deg,#e91e8c,#5563f5)', boxShadow:'0 0 16px rgba(233,30,140,0.35)' }}>
            <BookOpen size={17} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-bold leading-none"
              style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>CoICT</h1>
            <p className="text-[10px] mt-0.5" style={{ color:'var(--text-muted)' }}>Digital Repository</p>
          </div>
          <button onClick={toggleTheme}
            className="p-1.5 rounded-lg transition-all hover:scale-105 flex-shrink-0"
            style={{ color:'var(--text-muted)', background:'var(--bg-elevated)', border:'1px solid var(--border-color)' }}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}>
            {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
          </button>
        </div>
      </div>

      {/* Role badge */}
      <div className="px-3 py-2.5 flex-shrink-0"
        style={{ borderBottom: '1px solid var(--border-color)' }}>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold"
          style={{ background:meta.bg, border:`1px solid ${meta.border}`, color:meta.color, fontFamily:'Syne,sans-serif' }}>
          <meta.Icon size={13} />
          <span>{meta.portal}</span>
          <ChevronRight size={11} className="ml-auto opacity-50" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin px-2 py-1">
        {role === 'guest'    && <GuestNav />}
        {role === 'student'  && <StudentNav  u={unreadCount} />}
        {role === 'lecturer' && <LecturerNav u={unreadCount} />}
        {role === 'admin'    && <AdminNav    u={unreadCount} />}
      </nav>

      {/* User / Guest card */}
      <div className="p-3 flex-shrink-0"
        style={{ borderTop: '1px solid var(--border-color)' }}>
        {user?.isGuest ? (
          <button onClick={e => { e.stopPropagation(); logout(); navigate('/login') }}

            className="w-full flex items-center gap-3 p-2.5 rounded-xl transition-all"
            style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)' }}
            onMouseEnter={e => e.currentTarget.style.borderColor='rgba(233,30,140,0.35)'}
            onMouseLeave={e => e.currentTarget.style.borderColor='var(--border-color)'}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background:'rgba(139,92,246,0.2)', border:'1px solid rgba(139,92,246,0.3)' }}>
              <Users size={14} style={{ color:'#8b5cf6' }} />
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-xs font-semibold" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>Browsing as Guest</p>
              <p className="text-[10px]" style={{ color:'var(--text-muted)' }}>Sign in for full access</p>
            </div>
            <LogIn size={13} style={{ color:'var(--accent)' }} />
          </button>
        ) : (
          <div className="flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-colors"
            style={{ background:'var(--bg-elevated)' }}
            onClick={() => navigate('/profile')}
            onMouseEnter={e => e.currentTarget.style.background='var(--bg-surface)'}
            onMouseLeave={e => e.currentTarget.style.background='var(--bg-elevated)'}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background:'linear-gradient(135deg,#e91e8c,#5563f5)', boxShadow:'0 0 10px rgba(233,30,140,0.3)' }}>
              <span className="text-white font-bold text-xs" style={{ fontFamily:'Syne,sans-serif' }}>
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate leading-none mb-0.5"
                style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
                {user?.name}
              </p>
              <p className="text-[10px] truncate capitalize"
                style={{ color:'var(--text-muted)' }}>
                {role} · {user?.department?.split(' ')[0] || 'CoICT'}
              </p>
            </div>
            <button
              onClick={e => { e.stopPropagation(); logout(); navigate('/login') }}
              className="flex-shrink-0 p-1 rounded-lg transition-colors"
              style={{ color:'var(--text-muted)' }}
              onMouseEnter={e => { e.stopPropagation(); e.currentTarget.style.color='#ef4444' }}
              onMouseLeave={e => { e.currentTarget.style.color='var(--text-muted)' }}
              title="Sign out">
              <LogOut size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

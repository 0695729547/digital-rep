import { Routes, Route, Navigate, Link } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import MainLayout from './components/layout/MainLayout'
import { BookOpen, Home } from 'lucide-react'

import { LoginPage }    from './pages/LoginPage'
import RegisterPage     from './pages/RegisterPage'
import DashboardPage    from './pages/DashboardPage'
import SearchPage       from './pages/SearchPage'
import DocumentDetailPage from './pages/DocumentDetailPage'
import UploadPage       from './pages/UploadPage'
import BookmarksPage    from './pages/BookmarksPage'
import ProfilePage      from './pages/ProfilePage'
import MyUploadsPage    from './pages/MyUploadsPage'
import NotificationsPage from './pages/NotificationsPage'
import SettingsPage     from './pages/SettingsPage'
import HelpPage         from './pages/HelpPage'

import MyStatsPage           from './pages/student/MyStatsPage'
import LecturerStudentsPage  from './pages/lecturer/LecturerStudentsPage'
import LecturerReviewsPage   from './pages/lecturer/LecturerReviewsPage'
import LecturerAnalyticsPage from './pages/lecturer/LecturerAnalyticsPage'
import LecturerReportsPage   from './pages/lecturer/LecturerReportsPage'

import AdminDashboardPage  from './pages/admin/AdminDashboardPage'
import AdminDocumentsPage  from './pages/admin/AdminDocumentsPage'
import AdminUsersPage      from './pages/admin/AdminUsersPage'
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage'
import AdminAnalyticsPage  from './pages/admin/AdminAnalyticsPage'
import AdminReportsPage    from './pages/admin/AdminReportsPage'

/* ── Loader ────────────────────────────────────────────────────────────────── */
const Loader = () => (
  <div className="min-h-screen flex items-center justify-center"
    style={{ background: 'var(--bg-primary)' }}>
    <div className="flex flex-col items-center gap-4">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center relative"
        style={{ background: 'linear-gradient(135deg,#e91e8c,#5563f5)', boxShadow: '0 0 30px rgba(233,30,140,0.4)' }}>
        <BookOpen size={26} className="text-white" />
        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 animate-spin"
          style={{ borderColor: 'var(--accent) transparent transparent transparent', background: 'transparent' }} />
      </div>
      <p className="text-sm animate-pulse"
        style={{ color: 'var(--text-muted)', fontFamily: 'Syne,sans-serif' }}>
        Loading CoICT Repository…
      </p>
    </div>
  </div>
)

/* ── 404 ───────────────────────────────────────────────────────────────────── */
const NotFoundPage = () => (
  <div className="min-h-screen flex items-center justify-center p-6"
    style={{ background: 'var(--bg-primary)' }}>
    <div className="text-center max-w-md">
      <p className="font-display font-bold leading-none gradient-text select-none"
        style={{ fontSize: 'clamp(5rem,18vw,8rem)', fontFamily: 'Syne,sans-serif' }}>
        404
      </p>
      <h1 className="font-display font-bold text-2xl mb-3 -mt-4"
        style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
        Page not found
      </h1>
      <p className="text-sm mb-8 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        The page you are looking for doesn't exist or has been moved.
      </p>
      <div className="flex gap-3 justify-center">
        <Link to="/dashboard" className="btn-primary flex items-center gap-2 text-sm">
          <Home size={15} /> Dashboard
        </Link>
        <Link to="/search" className="btn-secondary text-sm">Search Research</Link>
      </div>
    </div>
  </div>
)

/* ── Route guards ──────────────────────────────────────────────────────────── */
// Full guard — blocks guests too unless guestAllowed
const Guard = ({ children, roles, guestAllowed = false }) => {
  const { user, loading } = useAuth()
  if (loading) return <Loader />
  if (!user) return <Navigate to="/login" replace />
  if (!guestAllowed && user.isGuest) return <Navigate to="/login" replace />
  if (roles && !user.isGuest && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />
  return children
}

// Public routes (redirect logged-in users)
const Public = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return <Loader />
  if (user) return <Navigate to="/dashboard" replace />
  return children
}

/* ── App ───────────────────────────────────────────────────────────────────── */
export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public auth */}
        <Route path="/login"    element={<Public><LoginPage /></Public>} />
        <Route path="/register" element={<Public><RegisterPage /></Public>} />

        {/* Protected layout — guests allowed on browse-only routes */}
        <Route element={<Guard guestAllowed><MainLayout /></Guard>}>
          <Route index element={<Navigate to="/dashboard" replace />} />

          {/* Guest + all users can access these */}
          <Route path="/dashboard"      element={<DashboardPage />} />
          <Route path="/search"         element={<SearchPage />} />
          <Route path="/documents/:id"  element={<DocumentDetailPage />} />
          <Route path="/help"           element={<HelpPage />} />

          {/* Authenticated users only */}
          <Route path="/upload"         element={<Guard><UploadPage /></Guard>} />
          <Route path="/bookmarks"      element={<Guard><BookmarksPage /></Guard>} />
          <Route path="/my-uploads"     element={<Guard><MyUploadsPage /></Guard>} />
          <Route path="/profile"        element={<Guard><ProfilePage /></Guard>} />
          <Route path="/notifications"  element={<Guard><NotificationsPage /></Guard>} />
          <Route path="/settings"       element={<Guard><SettingsPage /></Guard>} />
          <Route path="/my-stats"       element={<Guard><MyStatsPage /></Guard>} />

          {/* Lecturer + Admin */}
          <Route path="/lecturer/students"  element={<Guard roles={['lecturer','admin']}><LecturerStudentsPage /></Guard>} />
          <Route path="/lecturer/reviews"   element={<Guard roles={['lecturer','admin']}><LecturerReviewsPage /></Guard>} />
          <Route path="/lecturer/analytics" element={<Guard roles={['lecturer','admin']}><LecturerAnalyticsPage /></Guard>} />
          <Route path="/lecturer/reports"   element={<Guard roles={['lecturer','admin']}><LecturerReportsPage /></Guard>} />

          {/* Admin only */}
          <Route path="/admin"             element={<Guard roles={['admin']}><AdminDashboardPage /></Guard>} />
          <Route path="/admin/documents"   element={<Guard roles={['admin']}><AdminDocumentsPage /></Guard>} />
          <Route path="/admin/users"       element={<Guard roles={['admin']}><AdminUsersPage /></Guard>} />
          <Route path="/admin/categories"  element={<Guard roles={['admin']}><AdminCategoriesPage /></Guard>} />
          <Route path="/admin/analytics"   element={<Guard roles={['admin']}><AdminAnalyticsPage /></Guard>} />
          <Route path="/admin/reports"     element={<Guard roles={['admin']}><AdminReportsPage /></Guard>} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  )
}

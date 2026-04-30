import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import {
  BookOpen, Eye, EyeOff, ArrowRight, Loader2, Sun, Moon,
  GraduationCap, Shield, BookMarked, UserX, Users,
} from 'lucide-react'
import toast from 'react-hot-toast'

/* ── Shared auth shell ─────────────────────────────────────────────────────── */
function AuthShell({ children, title, subtitle }) {
  const { theme, toggleTheme } = useTheme()
  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-primary)' }}>
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:flex-col lg:justify-between lg:w-[46%] p-14 relative overflow-hidden flex-shrink-0"
        style={{ background: 'var(--bg-secondary)', borderRight: '1px solid var(--border-color)' }}>
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(circle at 30% 70%, rgba(233,30,140,0.1) 0%, transparent 60%)' }} />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full"
          style={{ background: 'rgba(233,30,140,0.05)', border: '1px solid rgba(233,30,140,0.1)' }} />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#e91e8c,#5563f5)', boxShadow: '0 0 20px rgba(233,30,140,0.4)' }}>
            <BookOpen size={20} className="text-white" />
          </div>
          <div>
            <p className="font-bold leading-none" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>CoICT</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>University of Dar es Salaam</p>
          </div>
        </div>

        {/* Hero */}
        <div className="relative space-y-6">
          <h2 className="font-display font-bold text-4xl xl:text-5xl leading-tight"
            style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
            Advancing Research,<br /><span className="gradient-text">Together.</span>
          </h2>
          <p className="text-sm leading-relaxed max-w-sm" style={{ color: 'var(--text-secondary)' }}>
            The official digital repository for CoICT — College of Information and Communication Technology,
            University of Dar es Salaam. Access thousands of theses, research papers, and academic projects.
          </p>
          <div className="flex flex-wrap gap-2">
            {['Machine Learning', 'IoT', 'Blockchain', 'Data Science', 'Cybersecurity'].map(t => (
              <span key={t} className="badge-accent text-xs">{t}</span>
            ))}
          </div>
          {/* Role cards */}
          <div className="space-y-2">
            {[
              { Icon: GraduationCap, role: 'Students',  desc: 'Upload, discover & track your research',  color: '#10b981' },
              { Icon: BookMarked,    role: 'Lecturers', desc: 'Supervise, review & analyse submissions',  color: '#0ea5e9' },
              { Icon: Shield,        role: 'Admins',    desc: 'Full system control & management',         color: '#e91e8c' },
              { Icon: Users,         role: 'Guests',    desc: 'Browse & read without signing in',         color: '#8b5cf6' },
            ].map(r => (
              <div key={r.role} className="flex items-center gap-3 p-3 rounded-xl"
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)' }}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: `${r.color}18` }}>
                  <r.Icon size={14} style={{ color: r.color }} />
                </div>
                <div>
                  <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>{r.role}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="relative grid grid-cols-3 gap-3">
          {[['1,200+', 'Research Papers'], ['6', 'Departments'], ['400+', 'Researchers']].map(([n, l]) => (
            <div key={l} className="p-3 rounded-xl"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)' }}>
              <p className="font-bold text-lg" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>{n}</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 overflow-y-auto"
        style={{ background: 'var(--bg-primary)' }}>
        <div className="w-full max-w-md">
          {/* Mobile header */}
          <div className="flex items-center justify-between mb-8 lg:mb-0">
            <div className="lg:hidden flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#e91e8c,#5563f5)' }}>
                <BookOpen size={17} className="text-white" />
              </div>
              <p className="font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>CoICT Repository</p>
            </div>
            <button onClick={toggleTheme}
              className="p-2 rounded-xl transition-all hover:scale-105"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>

          <div className="mb-8 mt-8 lg:mt-0">
            <h2 className="font-display font-bold text-3xl mb-2"
              style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
              {title}
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  )
}

/* ── Login Page ───────────────────────────────────────────────────────────── */
export function LoginPage() {
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading,  setLoading]  = useState(false)
  const { login, continueAsGuest } = useAuth()
  const navigate = useNavigate()

  const fillDemo = (role) => {
    const c = {
      admin:    ['admin@coict.ac.tz', 'password123'],
      lecturer: ['lecturer@coict.ac.tz', 'password123'],
      student:  ['student@coict.ac.tz', 'password123'],
    }
    setEmail(c[role][0]); setPassword(c[role][1])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const u = await login(email, password)
      toast.success(`Welcome back, ${u.name.split(' ')[0]}!`)
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials')
    } finally { setLoading(false) }
  }

  const handleGuest = () => {
    continueAsGuest()
    toast.success('Browsing as guest — sign in for full access')
    navigate('/dashboard')
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to your CoICT account to continue">
      {/* Demo quick login */}
      <div className="mb-6 p-4 rounded-xl"
        style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}>
        <p className="text-xs font-semibold uppercase tracking-wider mb-3"
          style={{ color: 'var(--text-muted)', fontFamily: 'Syne,sans-serif' }}>
          Quick Demo Login
        </p>
        <div className="flex gap-2">
          {['admin', 'lecturer', 'student'].map(r => (
            <button key={r} onClick={() => fillDemo(r)}
              className="flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all hover:scale-105"
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-secondary)',
                fontFamily: 'Syne,sans-serif',
              }}>
              {r}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Email address</label>
          <input type="email" placeholder="you@coict.ac.tz"
            value={email} onChange={e => setEmail(e.target.value)}
            className="input" required autoComplete="email" />
        </div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <input type={showPass ? 'text' : 'password'} placeholder="Enter your password"
              value={password} onChange={e => setPassword(e.target.value)}
              className="input pr-11" required autoComplete="current-password" />
            <button type="button" onClick={() => setShowPass(s => !s)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
              style={{ color: 'var(--text-muted)' }}>
              {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={loading}
          className="btn-primary w-full h-11 flex items-center justify-center gap-2">
          {loading
            ? <Loader2 size={18} className="animate-spin" />
            : <><span>Sign In</span><ArrowRight size={15} /></>}
        </button>
      </form>

      {/* Guest button */}
      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full" style={{ borderTop: '1px solid var(--border-color)' }} />
        </div>
        <div className="relative flex justify-center text-xs" style={{ color: 'var(--text-muted)' }}>
          <span className="px-3" style={{ background: 'var(--bg-primary)' }}>or</span>
        </div>
      </div>

      <button onClick={handleGuest}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all hover:scale-[1.01]"
        style={{
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-color)',
          color: 'var(--text-secondary)',
        }}
        onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(139,92,246,0.4)'}
        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}>
        <Users size={15} style={{ color: '#8b5cf6' }} />
        Continue as Guest
        <span className="text-xs px-2 py-0.5 rounded-full"
          style={{ background: 'rgba(139,92,246,0.12)', color: '#a78bfa', border: '1px solid rgba(139,92,246,0.25)' }}>
          Browse only
        </span>
      </button>
      <p className="text-xs text-center mt-2" style={{ color: 'var(--text-muted)' }}>
        Guests can browse documents but cannot upload, download, or bookmark.
      </p>

      <p className="mt-5 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
        Don't have an account?{' '}
        <Link to="/register" className="font-semibold transition-colors hover:opacity-80"
          style={{ color: 'var(--accent)' }}>
          Create one
        </Link>
      </p>
    </AuthShell>
  )
}

/* ── Register Page ───────────────────────────────────────────────────────── */
const DEPTS = [
  'Computer Science & Engineering', 'Information Technology',
  'Electronics & Telecommunications', 'Electrical Engineering',
  'Mathematics & Statistics', 'Data Science & AI',
]

export function RegisterPage() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'student', department: '', studentId: '',
  })
  const [showPass, setShowPass] = useState(false)
  const [loading,  setLoading]  = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()
  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      const u = await register(form)
      toast.success(`Welcome to CoICT Repository, ${u.name.split(' ')[0]}!`)
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <AuthShell title="Create account" subtitle="Join the CoICT research community today">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Full Name</label>
          <input type="text" placeholder="Dr. John Doe" value={form.name}
            onChange={set('name')} className="input" required />
        </div>
        <div>
          <label className="label">Email Address</label>
          <input type="email" placeholder="you@coict.ac.tz" value={form.email}
            onChange={set('email')} className="input" required />
        </div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <input type={showPass ? 'text' : 'password'} placeholder="Minimum 6 characters"
              value={form.password} onChange={set('password')}
              className="input pr-11" required minLength={6} />
            <button type="button" onClick={() => setShowPass(s => !s)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
              style={{ color: 'var(--text-muted)' }}>
              {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Role</label>
            <select value={form.role} onChange={set('role')} className="select">
              <option value="student">Student</option>
              <option value="lecturer">Lecturer</option>
            </select>
          </div>
          <div>
            <label className="label">Student/Staff ID</label>
            <input type="text" placeholder="CS2024001" value={form.studentId}
              onChange={set('studentId')} className="input" />
          </div>
        </div>
        <div>
          <label className="label">Department</label>
          <select value={form.department} onChange={set('department')} className="select">
            <option value="">Select your department</option>
            {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <button type="submit" disabled={loading}
          className="btn-primary w-full h-11 flex items-center justify-center gap-2 mt-1">
          {loading
            ? <Loader2 size={18} className="animate-spin" />
            : <><span>Create Account</span><ArrowRight size={15} /></>}
        </button>
      </form>
      <p className="mt-5 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
        Already have an account?{' '}
        <Link to="/login" className="font-semibold transition-colors hover:opacity-80"
          style={{ color: 'var(--accent)' }}>
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}

export default LoginPage

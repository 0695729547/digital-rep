import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const AuthContext = createContext(null)

// Guest user constant
export const GUEST_USER = {
  _id: 'guest',
  name: 'Guest',
  email: '',
  role: 'guest',
  department: '',
  isGuest: true,
}

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate()
  const [user,          setUser]          = useState(null)
  const [loading,       setLoading]       = useState(true)
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    const token = localStorage.getItem('token')
    const guestMode = localStorage.getItem('guestMode')
    if (guestMode === 'true') {
      setUser(GUEST_USER)
      setLoading(false)
      return
    }
    if (!token) { setLoading(false); return }
    authAPI.getMe()
      .then(res => setUser(res.data.user))
      .catch(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      })
      .finally(() => setLoading(false))
  }, [])

  const fetchNotifications = useCallback(async () => {
    if (!user || user.isGuest) return
    try {
      const res = await authAPI.getNotifications()
      setNotifications(res.data.notifications || [])
    } catch { /* silent */ }
  }, [user])

  useEffect(() => {
    if (user && !user.isGuest) {
      fetchNotifications()
      const interval = setInterval(fetchNotifications, 30_000)
      return () => clearInterval(interval)
    }
  }, [user, fetchNotifications])

  const login = async (email, password) => {
    localStorage.removeItem('guestMode')
    const res = await authAPI.login({ email, password })
    const { token, user: u } = res.data
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(u))
    setUser(u)
    return u
  }

  const register = async (data) => {
    localStorage.removeItem('guestMode')
    const res = await authAPI.register(data)
    const { token, user: u } = res.data
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(u))
    setUser(u)
    return u
  }

  const continueAsGuest = () => {
    localStorage.setItem('guestMode', 'true')
    setUser(GUEST_USER)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('guestMode')
    setUser(null)
    setNotifications([])
    navigate("/login")
    toast.success('Signed out successfully')
  }

  const updateUser = (updates) => {
    setUser(prev => {
      const next = { ...prev, ...updates }
      localStorage.setItem('user', JSON.stringify(next))
      return next
    })
  }

  const markNotificationRead = async (id) => {
    if (user?.isGuest) return
    try {
      await authAPI.markNotificationRead(id)
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n))
    } catch { /* silent */ }
  }

  const markAllRead = async () => {
    if (user?.isGuest) return
    try {
      await authAPI.markAllRead()
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    } catch { /* silent */ }
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <AuthContext.Provider value={{
      user, loading, notifications, unreadCount,
      login, register, logout, updateUser, continueAsGuest,
      markNotificationRead, markAllRead, fetchNotifications,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}

export default AuthContext

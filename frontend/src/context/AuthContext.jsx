import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser]                   = useState(null)
  const [loading, setLoading]             = useState(true)
  const [notifications, setNotifications] = useState([])

  // Rehydrate from token on mount
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { setLoading(false); return }

    authAPI.getMe()
      .then(res => setUser(res.data.user))
      .catch(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      })
      .finally(() => setLoading(false))
  }, [])

  // Poll for notifications while logged in
  const fetchNotifications = useCallback(async () => {
    try {
      const res = await authAPI.getNotifications()
      setNotifications(res.data.notifications || [])
    } catch { /* silent */ }
  }, [])

  useEffect(() => {
    if (!user) return
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30_000)
    return () => clearInterval(interval)
  }, [user, fetchNotifications])

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password })
    const { token, user: u } = res.data
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(u))
    setUser(u)
    return u
  }

  const register = async (data) => {
    const res = await authAPI.register(data)
    const { token, user: u } = res.data
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(u))
    setUser(u)
    return u
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setNotifications([])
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
    try {
      await authAPI.markNotificationRead(id)
      setNotifications(prev =>
        prev.map(n => n._id === id ? { ...n, read: true } : n)
      )
    } catch { /* silent */ }
  }

  const markAllRead = async () => {
    try {
      await authAPI.markAllRead()
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    } catch { /* silent */ }
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <AuthContext.Provider value={{
      user, loading,
      notifications, unreadCount,
      login, register, logout, updateUser,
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

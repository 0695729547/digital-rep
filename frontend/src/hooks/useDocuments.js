import { useState, useEffect, useCallback, useRef } from 'react'
import { documentAPI } from '../services/api'

/**
 * Hook for fetching documents with caching, pagination and search
 */
export function useDocuments(initialParams = {}) {
  const [documents, setDocuments] = useState([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 12 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [params, setParams] = useState({ page: 1, limit: 12, ...initialParams })
  const abortRef = useRef(null)

  const fetch = useCallback(async (overrideParams) => {
    // Cancel previous request
    if (abortRef.current) abortRef.current.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)

    try {
      const fetchParams = overrideParams || params
      const res = await documentAPI.getAll(fetchParams)
      setDocuments(res.data.documents || [])
      setPagination(res.data.pagination || { total: 0, page: 1, pages: 1 })
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.response?.data?.message || 'Failed to load documents')
      }
    } finally {
      setLoading(false)
    }
  }, [params])

  useEffect(() => {
    fetch()
    return () => { if (abortRef.current) abortRef.current.abort() }
  }, [params])

  const updateParams = useCallback((updates) => {
    setParams(prev => ({ ...prev, ...updates, page: updates.page || 1 }))
  }, [])

  const goToPage = useCallback((page) => {
    setParams(prev => ({ ...prev, page }))
  }, [])

  const refresh = useCallback(() => fetch(), [fetch])

  return { documents, pagination, loading, error, params, updateParams, goToPage, refresh, setDocuments }
}

/**
 * Hook for a single document
 */
export function useDocument(id) {
  const [document, setDocument] = useState(null)
  const [related, setRelated] = useState([])
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setError(null)

    documentAPI.getOne(id)
      .then(res => {
        setDocument(res.data.document)
        setRelated(res.data.related || [])
        setIsBookmarked(res.data.isBookmarked || false)
      })
      .catch(err => setError(err.response?.data?.message || 'Document not found'))
      .finally(() => setLoading(false))
  }, [id])

  return { document, related, isBookmarked, setIsBookmarked, loading, error, setDocument }
}

/**
 * Hook for bookmark state management
 */
export function useBookmarks() {
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set())
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    import('../services/api').then(({ bookmarkAPI }) => {
      bookmarkAPI.getAll({ limit: 500 })
        .then(res => {
          const ids = new Set(res.data.documents?.map(d => d._id) || [])
          setBookmarkedIds(ids)
          setLoaded(true)
        })
        .catch(() => setLoaded(true))
    })
  }, [])

  const toggle = useCallback(async (docId) => {
    const { bookmarkAPI } = await import('../services/api')
    const res = await bookmarkAPI.toggle(docId)
    setBookmarkedIds(prev => {
      const next = new Set(prev)
      res.data.bookmarked ? next.add(docId) : next.delete(docId)
      return next
    })
    return res.data
  }, [])

  return { bookmarkedIds, loaded, toggle }
}

/**
 * Hook for debounced value
 */
export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}

/**
 * Hook for local storage state
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch {
      return initialValue
    }
  })

  const setStoredValue = useCallback((val) => {
    try {
      const valueToStore = val instanceof Function ? val(value) : val
      setValue(valueToStore)
      localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (err) {
      console.error(err)
    }
  }, [key, value])

  return [value, setStoredValue]
}

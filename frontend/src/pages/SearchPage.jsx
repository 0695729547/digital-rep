import { useState, useEffect, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { documentAPI, categoryAPI, bookmarkAPI } from '../services/api'
import DocumentCard from '../components/documents/DocumentCard'
import { CardSkeleton } from '../components/common/Skeletons'
import { Pagination } from '../components/common/UI'
import { Search, SlidersHorizontal, X, LayoutGrid, List } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const DEPTS  = ['Computer Science & Engineering','Information Technology','Electronics & Telecommunications','Electrical Engineering','Mathematics & Statistics','Data Science & AI']
const SORTS  = [['newest','Newest'],['oldest','Oldest'],['views','Most Viewed'],['downloads','Most Downloaded'],['title','Title A–Z'],['year','Year Latest']]
const YEARS  = Array.from({ length: 15 }, (_, i) => new Date().getFullYear() - i)

export default function SearchPage() {
  const [sp, setSP] = useSearchParams()
  const [docs,       setDocs]       = useState([])
  const [cats,       setCats]       = useState([])
  const [pagination, setPagination] = useState({ total:0, page:1, pages:1 })
  const [loading,    setLoading]    = useState(false)
  const [bookmarks,  setBookmarks]  = useState(new Set())
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [viewMode,   setViewMode]   = useState('grid')
  const [input,      setInput]      = useState(sp.get('search') || '')
  const debRef = useRef(null)

  const [f, setF] = useState({
    search: sp.get('search') || '', department: sp.get('department') || '',
    category: sp.get('category') || '', year: sp.get('year') || '',
    keyword: sp.get('keyword') || '', sort: sp.get('sort') || 'newest',
    page: parseInt(sp.get('page') || '1'),
  })

  useEffect(() => {
    categoryAPI.getAll().then(r => setCats(r.data.categories || [])).catch(() => {})
    bookmarkAPI.getAll({ limit: 500 }).then(r => setBookmarks(new Set(r.data.documents?.map(d => d._id) || []))).catch(() => {})
  }, [])

  useEffect(() => {
    const p = {}
    if (f.search)     p.search     = f.search
    if (f.department) p.department = f.department
    if (f.category)   p.category   = f.category
    if (f.year)       p.year       = f.year
    if (f.keyword)    p.keyword    = f.keyword
    p.sort = f.sort; p.page = f.page; p.limit = 12
    const u = new URLSearchParams()
    Object.entries(p).forEach(([k,v]) => { if (v) u.set(k, String(v)) })
    setSP(u, { replace: true })
    setLoading(true)
    documentAPI.getAll(p)
      .then(r => { setDocs(r.data.documents || []); setPagination(r.data.pagination || {}) })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }, [f])

  const upd = (k, v) => setF(p => ({ ...p, [k]: v, page: k !== 'page' ? 1 : v }))
  const handleSearch = v => { setInput(v); clearTimeout(debRef.current); debRef.current = setTimeout(() => upd('search', v), 400) }
  const clearAll = () => { setF({ search:'', department:'', category:'', year:'', keyword:'', sort:'newest', page:1 }); setInput('') }

  const handleBookmark = async (id) => {
    try {
      const r = await bookmarkAPI.toggle(id)
      setBookmarks(prev => { const n = new Set(prev); r.data.bookmarked ? n.add(id) : n.delete(id); return n })
      toast.success(r.data.message)
    } catch { toast.error('Failed') }
  }

  const activeFilters = [f.department, f.category, f.year, f.keyword].filter(Boolean).length

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="mb-7">
        <h1 className="font-display font-bold text-3xl mb-1" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>Discover Research</h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          {pagination.total > 0 ? `${pagination.total.toLocaleString()} documents found` : 'Search the CoICT research library'}
        </p>
      </div>

      {/* Search bar */}
      <div className="relative mb-5">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
        <input type="text" placeholder="Search by title, author, abstract, keywords…"
          value={input} onChange={e => handleSearch(e.target.value)}
          className="input pl-12 pr-10 text-base" style={{ height: '52px' }} />
        {input && (
          <button onClick={() => handleSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors"
            style={{ color: 'var(--text-muted)' }}>
            <X size={16} />
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-2 mb-5 flex-wrap">
        <button onClick={() => setFiltersOpen(o => !o)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
          style={{
            background: filtersOpen || activeFilters > 0 ? 'rgba(233,30,140,0.12)' : 'var(--bg-elevated)',
            border: filtersOpen || activeFilters > 0 ? '1px solid rgba(233,30,140,0.35)' : '1px solid var(--border-color)',
            color: filtersOpen || activeFilters > 0 ? 'var(--text-primary)' : 'var(--text-secondary)',
            fontFamily: 'Syne,sans-serif',
          }}>
          <SlidersHorizontal size={14} /> Filters
          {activeFilters > 0 && (
            <span className="text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center" style={{ background: 'var(--accent)' }}>
              {activeFilters}
            </span>
          )}
        </button>

        <select value={f.sort} onChange={e => upd('sort', e.target.value)}
          className="select text-sm w-auto" style={{ minWidth: '150px' }}>
          {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>

        {f.keyword && (
          <span className="badge-accent flex items-center gap-1.5 text-xs">
            #{f.keyword} <button onClick={() => upd('keyword', '')}><X size={10} /></button>
          </span>
        )}
        {activeFilters > 0 && (
          <button onClick={clearAll} className="flex items-center gap-1 text-sm transition-colors" style={{ color: '#ef4444' }}>
            <X size={13} /> Clear all
          </button>
        )}

        <div className="ml-auto flex gap-0.5 p-1 rounded-xl" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}>
          {[['grid', LayoutGrid], ['list', List]].map(([mode, Icon]) => (
            <button key={mode} onClick={() => setViewMode(mode)}
              className="p-2 rounded-lg transition-colors"
              style={{ background: viewMode === mode ? 'var(--bg-card)' : 'transparent', color: viewMode === mode ? 'var(--text-primary)' : 'var(--text-muted)' }}>
              <Icon size={14} />
            </button>
          ))}
        </div>
      </div>

      {/* Filter panel */}
      {filtersOpen && (
        <div className="card p-5 mb-6 animate-slide-up">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="label">Department</label>
              <select value={f.department} onChange={e => upd('department', e.target.value)} className="select text-sm">
                <option value="">All Departments</option>
                {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <select value={f.category} onChange={e => upd('category', e.target.value)} className="select text-sm">
                <option value="">All Categories</option>
                {cats.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Year</label>
              <select value={f.year} onChange={e => upd('year', e.target.value)} className="select text-sm">
                <option value="">All Years</option>
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Keyword</label>
              <input type="text" placeholder="e.g. machine learning"
                value={f.keyword} onChange={e => upd('keyword', e.target.value.toLowerCase())} className="input text-sm" />
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className={clsx('gap-4', viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'flex flex-col')}>
          {Array.from({ length: 9 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : docs.length === 0 ? (
        <div className="card p-16 text-center">
          <Search size={44} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
          <h3 className="font-display font-semibold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>No results found</h3>
          <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>Try adjusting your search terms or filters</p>
          <button onClick={clearAll} className="btn-secondary text-sm">Clear Filters</button>
        </div>
      ) : (
        <>
          <div className={clsx('gap-4', viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'flex flex-col')}>
            {docs.map(doc => (
              <DocumentCard key={doc._id} document={doc} onBookmark={handleBookmark} isBookmarked={bookmarks.has(doc._id)} compact={viewMode === 'list'} />
            ))}
          </div>
          <Pagination page={f.page} pages={pagination.pages} total={pagination.total} limit={12} onChange={p => upd('page', p)} />
        </>
      )}
    </div>
  )
}

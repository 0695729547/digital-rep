import { useState, useEffect, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { documentAPI, categoryAPI, bookmarkAPI } from '../services/api'
import DocumentCard from '../components/documents/DocumentCard'
import { CardSkeleton } from '../components/common/Skeletons'
import { Pagination } from '../components/common/UI'
import { useVoiceSearch } from '../hooks/useVoice'
import {
  Search, SlidersHorizontal, X, LayoutGrid, List,
  Mic, MicOff, ChevronDown, ChevronUp, Sparkles,
} from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const DEPTS = [
  'Computer Science & Engineering','Information Technology',
  'Electronics & Telecommunications','Electrical Engineering',
  'Mathematics & Statistics','Data Science & AI',
]
const DEGREE_LEVELS = [
  { value:'bachelor', label:'Bachelor Degree' },
  { value:'master',   label:'Master Degree'   },
  { value:'phd',      label:'PhD / Doctorate'  },
  { value:'diploma',  label:'Diploma'          },
  { value:'certificate', label:'Certificate'  },
  { value:'other',    label:'Other'            },
]
const SORTS = [
  ['newest','Newest First'],['oldest','Oldest First'],
  ['views','Most Viewed'],['downloads','Most Downloaded'],
  ['title','Title A–Z'],['year','Year (Latest)'],
]
const YEARS = Array.from({ length: 20 }, (_, i) => new Date().getFullYear() - i)
const LANGUAGES = ['English','Swahili','French','Arabic','Other']

export default function SearchPage() {
  const [sp, setSP] = useSearchParams()
  const navigate    = useNavigate()

  const [docs,        setDocs]        = useState([])
  const [cats,        setCats]        = useState([])
  const [pagination,  setPagination]  = useState({ total:0, page:1, pages:1 })
  const [loading,     setLoading]     = useState(false)
  const [bookmarks,   setBookmarks]   = useState(new Set())
  const [showFilters, setShowFilters] = useState(false)
  const [advFilters,  setAdvFilters]  = useState(false)
  const [viewMode,    setViewMode]    = useState('grid')
  const [input,       setInput]       = useState(sp.get('search') || '')
  const debRef = useRef(null)

  const initF = {
    search:      sp.get('search')     || '',
    department:  sp.get('department') || '',
    category:    sp.get('category')   || '',
    year:        sp.get('year')       || '',
    keyword:     sp.get('keyword')    || '',
    degreeLevel: sp.get('degreeLevel')|| '',
    minYear:     sp.get('minYear')    || '',
    maxYear:     sp.get('maxYear')    || '',
    language:    sp.get('language')   || '',
    supervisor:  sp.get('supervisor') || '',
    sort:        sp.get('sort')       || 'newest',
    page:        parseInt(sp.get('page') || '1'),
  }
  const [f, setF] = useState(initF)

  // Voice search
  const { listening, transcript, error: voiceError, start: startVoice, stop: stopVoice, supported: voiceSupported } = useVoiceSearch({
    onResult: (text) => {
      setInput(text)
      upd('search', text)
      toast.success(`Voice search: "${text}"`)
    }
  })

  useEffect(() => {
    if (transcript) setInput(transcript)
  }, [transcript])

  useEffect(() => {
    categoryAPI.getAll().then(r => setCats(r.data.categories || [])).catch(() => {})
    bookmarkAPI.getAll({ limit: 500 })
      .then(r => setBookmarks(new Set(r.data.documents?.map(d => d._id) || [])))
      .catch(() => {})
  }, [])

  useEffect(() => {
    const params = {}
    if (f.search)     params.search     = f.search
    if (f.department) params.department = f.department
    if (f.category)   params.category   = f.category
    if (f.year)       params.year       = f.year
    if (f.keyword)    params.keyword    = f.keyword
    if (f.degreeLevel) params.degreeLevel = f.degreeLevel
    if (f.minYear)    params.minYear    = f.minYear
    if (f.maxYear)    params.maxYear    = f.maxYear
    if (f.language)   params.language   = f.language
    if (f.supervisor) params.supervisor = f.supervisor
    params.sort = f.sort
    params.page = f.page
    params.limit = 12

    const u = new URLSearchParams()
    Object.entries(params).forEach(([k,v]) => { if (v) u.set(k, String(v)) })
    setSP(u, { replace: true })

    setLoading(true)
    documentAPI.getAll(params)
      .then(r => { setDocs(r.data.documents || []); setPagination(r.data.pagination || {}) })
      .catch(() => toast.error('Failed to load documents'))
      .finally(() => setLoading(false))
  }, [f])

  const upd = (k, v) => setF(p => ({ ...p, [k]: v, page: k !== 'page' ? 1 : v }))
  const handleSearch = v => {
    setInput(v)
    clearTimeout(debRef.current)
    debRef.current = setTimeout(() => upd('search', v), 400)
  }

  const activeFilters = [
    f.department, f.category, f.year, f.keyword,
    f.degreeLevel, f.minYear, f.maxYear, f.language, f.supervisor
  ].filter(Boolean).length

  const clearAll = () => {
    setF({ search:'', department:'', category:'', year:'', keyword:'', degreeLevel:'',
           minYear:'', maxYear:'', language:'', supervisor:'', sort:'newest', page:1 })
    setInput('')
  }

  const handleBookmark = async (id) => {
    try {
      const r = await bookmarkAPI.toggle(id)
      setBookmarks(prev => { const n = new Set(prev); r.data.bookmarked ? n.add(id) : n.delete(id); return n })
      toast.success(r.data.message)
    } catch { toast.error('Failed to update bookmark') }
  }

  const handleVoice = () => {
    if (listening) stopVoice()
    else startVoice()
  }

  return (
    <div className="page-container py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-7">
        <h1 className="font-display font-bold text-3xl mb-1"
          style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
          Discover Research
        </h1>
        <p className="text-sm" style={{ color:'var(--text-muted)' }}>
          {pagination.total > 0
            ? `${pagination.total.toLocaleString()} documents found`
            : 'Search the CoICT research library'}
        </p>
      </div>

      {/* Search bar with voice */}
      <div className="relative mb-5">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color:'var(--text-muted)' }} />
        <input
          type="text"
          placeholder="Search by title, author, abstract, keywords… or use voice 🎤"
          value={input}
          onChange={e => handleSearch(e.target.value)}
          className="input pl-12 pr-28 text-base"
          style={{ height:'54px' }}
        />
        {/* Clear */}
        {input && (
          <button onClick={() => handleSearch('')}
            className="absolute right-14 top-1/2 -translate-y-1/2 transition-colors p-1 rounded"
            style={{ color:'var(--text-muted)' }}>
            <X size={16} />
          </button>
        )}
        {/* Voice button */}
        {voiceSupported && (
          <button onClick={handleVoice}
            className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all text-xs font-medium"
            style={{
              background: listening ? 'rgba(239,68,68,0.15)' : 'var(--bg-elevated)',
              border: `1px solid ${listening ? 'rgba(239,68,68,0.4)' : 'var(--border-color)'}`,
              color: listening ? '#ef4444' : 'var(--text-secondary)',
            }}>
            {listening
              ? <><MicOff size={14} className="animate-pulse" />Stop</>
              : <><Mic size={14} />Voice</>}
          </button>
        )}
      </div>

      {/* Voice feedback */}
      {listening && (
        <div className="flex items-center gap-3 p-3 rounded-xl mb-4 animate-fade-in"
          style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.25)' }}>
          <div className="flex gap-1 items-center">
            {[1,2,3,4].map(i => (
              <span key={i} className="w-1 rounded-full bg-red-400 animate-pulse"
                style={{ height:`${8+i*4}px`, animationDelay:`${i*0.1}s` }} />
            ))}
          </div>
          <p className="text-sm" style={{ color:'#fca5a5' }}>
            Listening… {transcript && <span className="font-medium">"{transcript}"</span>}
          </p>
        </div>
      )}
      {voiceError && (
        <p className="text-xs mb-3 p-2 rounded-lg" style={{ color:'#fca5a5', background:'rgba(239,68,68,0.08)' }}>
          {voiceError}
        </p>
      )}

      {/* Toolbar */}
      <div className="flex items-center gap-2 mb-5 flex-wrap">
        {/* Filter toggle */}
        <button onClick={() => setShowFilters(o => !o)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
          style={{
            background: showFilters || activeFilters > 0 ? 'rgba(233,30,140,0.12)' : 'var(--bg-elevated)',
            border: `1px solid ${showFilters || activeFilters > 0 ? 'rgba(233,30,140,0.35)' : 'var(--border-color)'}`,
            color: showFilters || activeFilters > 0 ? 'var(--text-primary)' : 'var(--text-secondary)',
            fontFamily:'Syne,sans-serif',
          }}>
          <SlidersHorizontal size={14} />
          Filters
          {activeFilters > 0 && (
            <span className="text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center"
              style={{ background:'var(--accent)' }}>
              {activeFilters}
            </span>
          )}
        </button>

        {/* Sort */}
        <select value={f.sort} onChange={e => upd('sort', e.target.value)}
          className="select text-sm w-auto" style={{ minWidth:'150px' }}>
          {SORTS.map(([v,l]) => <option key={v} value={v}>{l}</option>)}
        </select>

        {/* Active filter pills */}
        {f.degreeLevel && (
          <span className="badge flex items-center gap-1.5 text-xs"
            style={{ background:'rgba(85,99,245,0.15)', color:'#818cf8', border:'1px solid rgba(85,99,245,0.3)' }}>
            {DEGREE_LEVELS.find(d=>d.value===f.degreeLevel)?.label}
            <button onClick={() => upd('degreeLevel','')}><X size={10}/></button>
          </span>
        )}
        {f.keyword && (
          <span className="badge-accent flex items-center gap-1.5 text-xs">
            #{f.keyword}
            <button onClick={() => upd('keyword','')}><X size={10}/></button>
          </span>
        )}
        {f.language && (
          <span className="badge flex items-center gap-1.5 text-xs"
            style={{ background:'rgba(16,185,129,0.15)', color:'#10b981', border:'1px solid rgba(16,185,129,0.3)' }}>
            🌐 {f.language}
            <button onClick={() => upd('language','')}><X size={10}/></button>
          </span>
        )}

        {activeFilters > 0 && (
          <button onClick={clearAll}
            className="flex items-center gap-1 text-sm px-2 transition-colors"
            style={{ color:'#ef4444' }}>
            <X size={13} /> Clear all
          </button>
        )}

        {/* View toggle */}
        <div className="ml-auto flex gap-0.5 p-1 rounded-xl"
          style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)' }}>
          {[['grid',LayoutGrid],['list',List]].map(([mode,Icon]) => (
            <button key={mode} onClick={() => setViewMode(mode)}
              className="p-2 rounded-lg transition-all"
              style={{
                background: viewMode===mode ? 'var(--bg-card)' : 'transparent',
                color: viewMode===mode ? 'var(--text-primary)' : 'var(--text-muted)',
              }}>
              <Icon size={14} />
            </button>
          ))}
        </div>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="card p-5 mb-6 animate-slide-up">
          {/* Basic filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="label">Department</label>
              <select value={f.department} onChange={e=>upd('department',e.target.value)} className="select text-sm">
                <option value="">All Departments</option>
                {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <select value={f.category} onChange={e=>upd('category',e.target.value)} className="select text-sm">
                <option value="">All Categories</option>
                {cats.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Degree Level</label>
              <select value={f.degreeLevel} onChange={e=>upd('degreeLevel',e.target.value)} className="select text-sm">
                <option value="">All Levels</option>
                {DEGREE_LEVELS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Exact Year</label>
              <select value={f.year} onChange={e=>upd('year',e.target.value)} className="select text-sm">
                <option value="">Any Year</option>
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>

          {/* Advanced toggle */}
          <button onClick={() => setAdvFilters(o=>!o)}
            className="flex items-center gap-1.5 text-sm mb-4"
            style={{ color:'var(--accent)' }}>
            <Sparkles size={13} />
            Advanced Filters
            {advFilters ? <ChevronUp size={13}/> : <ChevronDown size={13}/>}
          </button>

          {advFilters && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4"
              style={{ borderTop:'1px solid var(--border-color)' }}>
              <div>
                <label className="label">Year From</label>
                <select value={f.minYear} onChange={e=>upd('minYear',e.target.value)} className="select text-sm">
                  <option value="">Any</option>
                  {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Year To</label>
                <select value={f.maxYear} onChange={e=>upd('maxYear',e.target.value)} className="select text-sm">
                  <option value="">Any</option>
                  {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Language</label>
                <select value={f.language} onChange={e=>upd('language',e.target.value)} className="select text-sm">
                  <option value="">Any Language</option>
                  {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Keyword (exact)</label>
                <input type="text" placeholder="e.g. blockchain"
                  value={f.keyword} onChange={e=>upd('keyword',e.target.value.toLowerCase())}
                  className="input text-sm"/>
              </div>
              <div>
                <label className="label">Supervisor</label>
                <input type="text" placeholder="Supervisor name"
                  value={f.supervisor} onChange={e=>upd('supervisor',e.target.value)}
                  className="input text-sm"/>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className={clsx('gap-4', viewMode==='grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'flex flex-col')}>
          {Array.from({length:9}).map((_,i) => <CardSkeleton key={i}/>)}
        </div>
      ) : docs.length === 0 ? (
        <div className="card p-16 text-center">
          <Search size={44} className="mx-auto mb-4" style={{ color:'var(--text-muted)' }}/>
          <h3 className="font-display font-semibold text-lg mb-2"
            style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
            No results found
          </h3>
          <p className="text-sm mb-5" style={{ color:'var(--text-secondary)' }}>
            Try adjusting your search terms, filters, or use voice search
          </p>
          <div className="flex gap-3 justify-center">
            <button onClick={clearAll} className="btn-secondary text-sm">Clear Filters</button>
            {voiceSupported && (
              <button onClick={handleVoice} className="btn-primary flex items-center gap-2 text-sm">
                <Mic size={14}/> Try Voice Search
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className={clsx('gap-4', viewMode==='grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'flex flex-col')}>
            {docs.map(doc => (
              <DocumentCard key={doc._id} document={doc}
                onBookmark={handleBookmark}
                isBookmarked={bookmarks.has(doc._id)}
                compact={viewMode==='list'} />
            ))}
          </div>
          <Pagination
            page={f.page} pages={pagination.pages}
            total={pagination.total} limit={12}
            onChange={p => upd('page', p)}
          />
        </>
      )}
    </div>
  )
}

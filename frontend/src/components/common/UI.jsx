import { useEffect } from 'react'
import { X } from 'lucide-react'
import clsx from 'clsx'

export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  useEffect(() => {
    const fn = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [onClose])

  if (!isOpen) return null
  const sizes = { sm:'max-w-sm', md:'max-w-md', lg:'max-w-lg', xl:'max-w-2xl' }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className={clsx('relative card p-6 w-full animate-slide-up', sizes[size])}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-bold text-lg" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg transition-colors" style={{ color:'var(--text-muted)' }}
            onMouseEnter={e=>e.currentTarget.style.color='var(--text-primary)'}
            onMouseLeave={e=>e.currentTarget.style.color='var(--text-muted)'}>
            <X size={17}/>
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, action, actionLabel }) {
  return (
    <div className="card p-14 text-center flex flex-col items-center gap-4">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background:'var(--bg-elevated)' }}>
        {Icon && <Icon size={28} style={{ color:'var(--text-muted)' }}/>}
      </div>
      <div>
        <h3 className="font-display font-semibold text-lg mb-1" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>{title}</h3>
        {description && <p className="text-sm" style={{ color:'var(--text-secondary)' }}>{description}</p>}
      </div>
      {action && <button onClick={action} className="btn-primary text-sm mt-1">{actionLabel||'Get started'}</button>}
    </div>
  )
}

export function Pagination({ page, pages, total, limit = 12, onChange }) {
  if (pages <= 1) return null
  const from = (page-1)*limit+1, to = Math.min(page*limit, total)
  const getPages = () => {
    if (pages<=7) return Array.from({length:pages},(_,i)=>i+1)
    const delta=2, range=[]
    for (let i=Math.max(2,page-delta);i<=Math.min(pages-1,page+delta);i++) range.push(i)
    if (page-delta>2) range.unshift('...')
    if (page+delta<pages-1) range.push('...')
    return [1,...range,pages]
  }
  return (
    <div className="flex flex-col items-center gap-3 mt-10">
      <div className="flex items-center gap-2">
        <button onClick={()=>onChange(page-1)} disabled={page===1} className="btn-secondary text-sm px-4 py-2 disabled:opacity-40">← Prev</button>
        <div className="flex gap-1">
          {getPages().map((p,i)=>
            p==='...'
              ? <span key={`e${i}`} className="w-9 h-9 flex items-center justify-center text-sm" style={{ color:'var(--text-muted)' }}>…</span>
              : <button key={p} onClick={()=>onChange(p)}
                  className="w-9 h-9 rounded-lg text-sm font-medium transition-all"
                  style={{ background:page===p?'var(--accent)':'var(--bg-elevated)', color:page===p?'#fff':'var(--text-secondary)', border:`1px solid ${page===p?'transparent':'var(--border-color)'}`, boxShadow:page===p?'0 0 16px rgba(233,30,140,0.35)':'none' }}>
                  {p}
                </button>
          )}
        </div>
        <button onClick={()=>onChange(page+1)} disabled={page===pages} className="btn-secondary text-sm px-4 py-2 disabled:opacity-40">Next →</button>
      </div>
      <p className="text-xs" style={{ color:'var(--text-muted)' }}>Showing {from}–{to} of {total.toLocaleString()} results</p>
    </div>
  )
}

export function StatusBadge({ status }) {
  const m = { approved:{cls:'badge-success',label:'✓ Approved'}, pending:{cls:'badge-warning',label:'⏳ Pending'}, rejected:{cls:'badge-error',label:'✗ Rejected'} }
  const {cls,label}=m[status]||{cls:'badge-info',label:status}
  return <span className={`badge ${cls}`}>{label}</span>
}

export function Spinner({ size='md', className='' }) {
  const s = { sm:'w-4 h-4 border-2', md:'w-8 h-8 border-2', lg:'w-12 h-12 border-3' }
  return <div className={clsx('rounded-full border-t-accent animate-spin', s[size], className)} style={{ borderColor:'var(--border-color)', borderTopColor:'var(--accent)' }}/>
}

export default Modal

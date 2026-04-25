import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI, documentAPI } from '../../services/api'
import { TableSkeleton } from '../../components/common/Skeletons'
import { CheckCircle, XCircle, ExternalLink, Clock, FileText, Search, ChevronLeft, ChevronRight, Loader2, AlertCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

const STATUS = { approved:'badge-success', pending:'badge-warning', rejected:'badge-error' }

export default function AdminDocumentsPage() {
  const [tab,    setTab]    = useState('pending')
  const [docs,   setDocs]   = useState([])
  const [loading,setLoading]= useState(true)
  const [pag,    setPag]    = useState({ total:0, page:1, pages:1 })
  const [page,   setPage]   = useState(1)
  const [search, setSearch] = useState('')
  const [acting, setActing] = useState({})
  const [rejectModal, setRejectModal] = useState(null)
  const [rejectReason, setRejectReason] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      let r
      if (tab === 'pending') {
        r = await adminAPI.getPendingDocs({ page, limit:15 })
      } else {
        r = await documentAPI.getAll({ status: tab==='all'?undefined:tab, page, limit:15, search:search||undefined })
      }
      setDocs(r.data.documents || [])
      setPag(r.data.pagination || {})
    } catch { toast.error('Failed to load') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [tab, page])
  useEffect(() => { const t = setTimeout(load, 400); return () => clearTimeout(t) }, [search])

  const approve = async (id) => {
    setActing(p=>({...p,[id]:'a'}))
    try { await adminAPI.approveDoc(id); setDocs(p=>p.filter(d=>d._id!==id)); toast.success('Approved!') }
    catch { toast.error('Failed') }
    finally { setActing(p=>({...p,[id]:null})) }
  }

  const rejectSubmit = async () => {
    if (!rejectModal) return
    setActing(p=>({...p,[rejectModal]:'r'}))
    try { await adminAPI.rejectDoc(rejectModal, rejectReason); setDocs(p=>p.filter(d=>d._id!==rejectModal)); toast.success('Rejected'); setRejectModal(null); setRejectReason('') }
    catch { toast.error('Failed') }
    finally { setActing(p=>({...p,[rejectModal]:null})) }
  }

  const TABS = [['pending','Pending'],['approved','Approved'],['rejected','Rejected'],['all','All']]

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl mb-1" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>Document Management</h1>
        <p className="text-sm" style={{ color:'var(--text-muted)' }}>Review and manage all submitted documents</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl w-fit mb-6" style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)' }}>
        {TABS.map(([v,l])=>(
          <button key={v} onClick={()=>{setTab(v);setPage(1)}}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap"
            style={{ background:tab===v?'var(--bg-card)':'transparent', color:tab===v?'var(--text-primary)':'var(--text-secondary)', fontFamily:'Syne,sans-serif' }}>
            {l}
          </button>
        ))}
      </div>

      {tab !== 'pending' && (
        <div className="relative mb-5">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color:'var(--text-muted)' }}/>
          <input type="text" placeholder="Search documents…" value={search} onChange={e=>setSearch(e.target.value)}
            className="input pl-10 sm:w-80 text-sm"/>
        </div>
      )}

      {loading ? <TableSkeleton rows={8}/> : docs.length === 0 ? (
        <div className="card p-14 text-center">
          <FileText size={40} className="mx-auto mb-3" style={{ color:'var(--text-muted)' }}/>
          <p style={{ color:'var(--text-muted)' }}>No {tab} documents found</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom:'1px solid var(--border-color)' }}>
                  {['Document','Author','Dept / Year','Status','Stats','Actions'].map(h=>(
                    <th key={h} className="text-left px-5 py-4 text-xs font-semibold uppercase tracking-wide whitespace-nowrap"
                      style={{ color:'var(--text-muted)', fontFamily:'Syne,sans-serif' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {docs.map((doc,i)=>(
                  <tr key={doc._id} className="transition-colors"
                    style={{ borderBottom:i<docs.length-1?'1px solid var(--border-color)':'none' }}
                    onMouseEnter={e=>e.currentTarget.style.background='var(--bg-elevated)'}
                    onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                    <td className="px-5 py-4 max-w-xs">
                      <Link to={`/documents/${doc._id}`} className="text-sm font-medium hover:underline line-clamp-2"
                        style={{ color:'var(--text-primary)' }}>{doc.title}</Link>
                      <p className="text-xs mt-0.5" style={{ color:'var(--text-muted)' }}>{formatDistanceToNow(new Date(doc.createdAt),{addSuffix:true})}</p>
                      {doc.status==='rejected'&&doc.rejectionReason&&(
                        <p className="text-xs mt-1 flex items-center gap-1 text-red-400"><AlertCircle size={10}/>{doc.rejectionReason}</p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm" style={{ color:'var(--text-secondary)' }}>{doc.uploadedBy?.name||'—'}</p>
                      <p className="text-xs" style={{ color:'var(--text-muted)' }}>{doc.uploadedBy?.email}</p>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <p className="text-sm" style={{ color:'var(--text-secondary)' }}>{doc.department?.split(' ')[0]}</p>
                      <p className="text-xs" style={{ color:'var(--text-muted)' }}>{doc.year}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`badge ${STATUS[doc.status]}`}>{doc.status}</span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <p className="text-xs" style={{ color:'var(--text-secondary)' }}>{doc.views||0} views</p>
                      <p className="text-xs" style={{ color:'var(--text-muted)' }}>{doc.downloads||0} dls</p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <Link to={`/documents/${doc._id}`}
                          className="p-2 rounded-lg transition-colors" style={{ color:'var(--text-muted)' }}
                          onMouseEnter={e=>e.currentTarget.style.color='var(--accent)'}
                          onMouseLeave={e=>e.currentTarget.style.color='var(--text-muted)'}>
                          <ExternalLink size={13}/>
                        </Link>
                        {doc.status==='pending'&&(
                          <>
                            <button onClick={()=>approve(doc._id)} disabled={!!acting[doc._id]}
                              className="p-2 rounded-lg transition-colors" style={{ color:'var(--text-muted)' }}
                              onMouseEnter={e=>e.currentTarget.style.color='#10b981'}
                              onMouseLeave={e=>e.currentTarget.style.color='var(--text-muted)'}>
                              {acting[doc._id]==='a'?<Loader2 size={13} className="animate-spin"/>:<CheckCircle size={13}/>}
                            </button>
                            <button onClick={()=>{setRejectModal(doc._id);setRejectReason('')}} disabled={!!acting[doc._id]}
                              className="p-2 rounded-lg transition-colors" style={{ color:'var(--text-muted)' }}
                              onMouseEnter={e=>e.currentTarget.style.color='#ef4444'}
                              onMouseLeave={e=>e.currentTarget.style.color='var(--text-muted)'}>
                              <XCircle size={13}/>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pag.pages>1&&(
            <div className="flex items-center justify-between px-5 py-3" style={{ borderTop:'1px solid var(--border-color)' }}>
              <p className="text-xs" style={{ color:'var(--text-muted)' }}>{((page-1)*15)+1}–{Math.min(page*15,pag.total)} of {pag.total}</p>
              <div className="flex gap-2">
                <button onClick={()=>setPage(p=>p-1)} disabled={page===1} className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1 disabled:opacity-40"><ChevronLeft size={13}/>Prev</button>
                <button onClick={()=>setPage(p=>p+1)} disabled={page===pag.pages} className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1 disabled:opacity-40">Next<ChevronRight size={13}/></button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Reject modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={()=>setRejectModal(null)}/>
          <div className="relative card p-6 w-full max-w-md animate-slide-up">
            <h3 className="font-display font-bold text-lg mb-2" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>Reject Document</h3>
            <p className="text-sm mb-4" style={{ color:'var(--text-secondary)' }}>Provide a reason to help the author improve their submission.</p>
            <textarea rows={3} value={rejectReason} onChange={e=>setRejectReason(e.target.value)}
              placeholder="Reason (optional)…" className="input resize-none mb-4"/>
            <div className="flex gap-3">
              <button onClick={rejectSubmit}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all"
                style={{ background:'rgba(239,68,68,0.15)', color:'#ef4444', border:'1px solid rgba(239,68,68,0.3)' }}
                onMouseEnter={e=>e.currentTarget.style.background='rgba(239,68,68,0.25)'}
                onMouseLeave={e=>e.currentTarget.style.background='rgba(239,68,68,0.15)'}>
                {acting[rejectModal]==='r'?<Loader2 size={14} className="animate-spin"/>:<XCircle size={14}/>} Confirm Reject
              </button>
              <button onClick={()=>setRejectModal(null)} className="flex-1 btn-secondary py-2.5 text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

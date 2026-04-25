import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { bookmarkAPI, documentAPI, authAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import DocumentCard from '../components/documents/DocumentCard'
import { CardSkeleton } from '../components/common/Skeletons'
import { Pagination } from '../components/common/UI'
import { Bookmark, FileText, User, Mail, Building2, Hash, Edit3, Save, X, Lock, CheckCircle, AlertCircle, Eye, Download, Loader2, Trash2, ExternalLink, Clock } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import clsx from 'clsx'

export function BookmarksPage() {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [pag, setPag] = useState({ total:0, page:1, pages:1 })
  const [page, setPage] = useState(1)

  const load = (p=1) => {
    setLoading(true)
    bookmarkAPI.getAll({ page:p, limit:12 })
      .then(r => { setDocs(r.data.documents||[]); setPag(r.data.pagination||{}) })
      .catch(()=>toast.error('Failed'))
      .finally(()=>setLoading(false))
  }
  useEffect(()=>{ load(page) }, [page])

  const remove = async (id) => {
    try { await bookmarkAPI.toggle(id); setDocs(p=>p.filter(d=>d._id!==id)); toast.success('Removed') }
    catch { toast.error('Failed') }
  }

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
          <Bookmark style={{ color:'var(--accent)' }} size={26}/> My Bookmarks
        </h1>
        <p className="text-sm" style={{ color:'var(--text-muted)' }}>{pag.total} saved documents</p>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({length:6}).map((_,i)=><CardSkeleton key={i}/>)}</div>
      ) : docs.length===0 ? (
        <div className="card p-16 text-center">
          <Bookmark size={44} className="mx-auto mb-4" style={{ color:'var(--text-muted)' }}/>
          <h3 className="font-display font-semibold text-lg mb-2" style={{ color:'var(--text-primary)' }}>No bookmarks yet</h3>
          <p className="text-sm mb-5" style={{ color:'var(--text-secondary)' }}>Save papers to read them later</p>
          <Link to="/search" className="btn-primary inline-flex items-center gap-2 text-sm">Discover Research</Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {docs.map(doc=><DocumentCard key={doc._id} document={doc} onBookmark={remove} isBookmarked/>)}
          </div>
          <Pagination page={page} pages={pag.pages} total={pag.total} limit={12} onChange={setPage}/>
        </>
      )}
    </div>
  )
}

export function MyUploadsPage() {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    setLoading(true)
    const p = { limit:50 }; if (filter!=='all') p.status=filter
    documentAPI.getMyUploads(p).then(r=>setDocs(r.data.documents||[])).catch(()=>toast.error('Failed')).finally(()=>setLoading(false))
  }, [filter])

  const del = async (id) => {
    if (!confirm('Delete permanently?')) return
    try { await documentAPI.delete(id); setDocs(p=>p.filter(d=>d._id!==id)); toast.success('Deleted') }
    catch { toast.error('Failed') }
  }

  const STS = { approved:'badge-success', pending:'badge-warning', rejected:'badge-error' }
  const STI = { approved:<CheckCircle size={11} className="text-emerald-400"/>, pending:<Clock size={11} className="text-amber-400"/>, rejected:<AlertCircle size={11} className="text-red-400"/> }

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
            <FileText style={{ color:'var(--accent)' }} size={26}/> My Submissions
          </h1>
          <p className="text-sm" style={{ color:'var(--text-muted)' }}>{docs.length} documents</p>
        </div>
        <Link to="/upload" className="btn-primary flex items-center gap-2 text-sm self-start">Upload New</Link>
      </div>
      <div className="flex gap-1 mb-6 p-1 rounded-xl w-fit" style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)' }}>
        {['all','approved','pending','rejected'].map(s=>(
          <button key={s} onClick={()=>setFilter(s)}
            className="px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all"
            style={{ background:filter===s?'var(--bg-card)':'transparent', color:filter===s?'var(--text-primary)':'var(--text-secondary)', fontFamily:'Syne,sans-serif' }}>
            {s}
          </button>
        ))}
      </div>
      {loading ? (
        <div className="space-y-3">{Array.from({length:4}).map((_,i)=>(
          <div key={i} className="card p-4 flex items-center gap-4">
            <div className="skeleton h-10 w-10 rounded-xl flex-shrink-0"/>
            <div className="flex-1 space-y-2"><div className="skeleton h-4 w-2/3 rounded"/><div className="skeleton h-3 w-1/3 rounded"/></div>
            <div className="skeleton h-6 w-20 rounded-full"/>
          </div>
        ))}</div>
      ) : docs.length===0 ? (
        <div className="card p-16 text-center">
          <FileText size={44} className="mx-auto mb-4" style={{ color:'var(--text-muted)' }}/>
          <h3 className="font-display font-semibold text-lg mb-2" style={{ color:'var(--text-primary)' }}>No submissions</h3>
          <p className="text-sm mb-5" style={{ color:'var(--text-secondary)' }}>Share your research with the community</p>
          <Link to="/upload" className="btn-primary inline-flex items-center gap-2 text-sm">Upload Research</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {docs.map(doc=>(
            <div key={doc._id} className="card p-4 sm:p-5 flex items-start gap-4 hover:border-opacity-30 transition-all"
              onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(233,30,140,0.2)'}
              onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border-color)'}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)' }}>
                <FileText size={16} style={{ color:'var(--text-muted)' }}/>
              </div>
              <div className="flex-1 min-w-0">
                <Link to={`/documents/${doc._id}`} className="font-display font-semibold text-sm hover:underline line-clamp-1 block"
                  style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>{doc.title}</Link>
                <div className="flex items-center gap-3 mt-1 text-xs flex-wrap" style={{ color:'var(--text-muted)' }}>
                  <span>{doc.department?.split(' ')[0]}</span><span>·</span><span>{doc.year}</span>
                  <span>·</span><span className="flex items-center gap-1"><Eye size={10}/>{doc.views||0}</span>
                  <span className="flex items-center gap-1"><Download size={10}/>{doc.downloads||0}</span>
                </div>
                {doc.status==='rejected'&&doc.rejectionReason&&(
                  <p className="text-xs mt-1 flex items-center gap-1" style={{ color:'#ef4444' }}>
                    <AlertCircle size={10}/>{doc.rejectionReason}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={`badge flex items-center gap-1 ${STS[doc.status]}`}>{STI[doc.status]}{doc.status}</span>
                <Link to={`/documents/${doc._id}`} className="p-1.5 rounded-lg transition-colors" style={{ color:'var(--text-muted)' }}
                  onMouseEnter={e=>e.currentTarget.style.color='var(--accent)'}
                  onMouseLeave={e=>e.currentTarget.style.color='var(--text-muted)'}><ExternalLink size={13}/></Link>
                <button onClick={()=>del(doc._id)} className="p-1.5 rounded-lg transition-colors" style={{ color:'var(--text-muted)' }}
                  onMouseEnter={e=>e.currentTarget.style.color='#ef4444'}
                  onMouseLeave={e=>e.currentTarget.style.color='var(--text-muted)'}><Trash2 size={13}/></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const DEPTS = ['Computer Science & Engineering','Information Technology','Electronics & Telecommunications','Electrical Engineering','Mathematics & Statistics','Data Science & AI']

export function ProfilePage() {
  const { user, updateUser, notifications, markNotificationRead, markAllRead, unreadCount } = useAuth()
  const [tab,     setTab]     = useState('profile')
  const [editing, setEditing] = useState(false)
  const [saving,  setSaving]  = useState(false)
  const [form,    setForm]    = useState({ name:user?.name||'', department:user?.department||'', bio:user?.bio||'', studentId:user?.studentId||'' })
  const [pf,      setPf]      = useState({ currentPassword:'', newPassword:'', confirmPassword:'' })
  const set = k => e => setForm(p=>({...p,[k]:e.target.value}))

  const saveProfile = async () => {
    setSaving(true)
    try { const r=await authAPI.updateProfile(form); updateUser(r.data.user); setEditing(false); toast.success('Profile updated!') }
    catch { toast.error('Failed') }
    finally { setSaving(false) }
  }
  const changePassword = async (e) => {
    e.preventDefault()
    if (pf.newPassword!==pf.confirmPassword) { toast.error('Passwords do not match'); return }
    if (pf.newPassword.length<6) { toast.error('Minimum 6 characters'); return }
    setSaving(true)
    try { await authAPI.changePassword({ currentPassword:pf.currentPassword, newPassword:pf.newPassword }); toast.success('Password changed!'); setPf({ currentPassword:'', newPassword:'', confirmPassword:'' }) }
    catch (err) { toast.error(err.response?.data?.message||'Failed') }
    finally { setSaving(false) }
  }

  const TABS = [{ id:'profile', label:'Profile' }, { id:'security', label:'Security' }, { id:'notifications', label:`Notifications${unreadCount>0?` (${unreadCount})`:''}` }]

  return (
    <div className="page-container py-8 max-w-4xl animate-fade-in">
      <h1 className="font-display font-bold text-3xl mb-8" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>Account Settings</h1>

      <div className="card p-6 mb-6 flex items-center gap-5">
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center flex-shrink-0"
          style={{ background:'linear-gradient(135deg,#e91e8c,#5563f5)', boxShadow:'0 0 24px rgba(233,30,140,0.35)' }}>
          <span className="text-white font-bold text-3xl" style={{ fontFamily:'Syne,sans-serif' }}>{user?.name?.charAt(0)}</span>
        </div>
        <div className="min-w-0">
          <h2 className="font-display font-bold text-xl" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>{user?.name}</h2>
          <p className="text-sm" style={{ color:'var(--text-secondary)' }}>{user?.email}</p>
          <div className="flex flex-wrap gap-2 mt-2">
            <span className="badge-accent capitalize">{user?.role}</span>
            {user?.department && <span className="badge text-xs" style={{ background:'var(--bg-elevated)', color:'var(--text-secondary)', border:'1px solid var(--border-color)' }}>{user.department}</span>}
          </div>
        </div>
      </div>

      <div className="flex gap-1 p-1 rounded-xl w-fit mb-6" style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)' }}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)}
            className="px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all"
            style={{ background:tab===t.id?'var(--bg-card)':'transparent', color:tab===t.id?'var(--text-primary)':'var(--text-secondary)', fontFamily:'Syne,sans-serif' }}>
            {t.label}
          </button>
        ))}
      </div>

      {tab==='profile' && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display font-semibold" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>Personal Information</h3>
            {editing
              ? <div className="flex gap-2">
                  <button onClick={saveProfile} disabled={saving} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
                    {saving?<Loader2 size={13} className="animate-spin"/>:<Save size={13}/>} Save
                  </button>
                  <button onClick={()=>setEditing(false)} className="btn-secondary text-sm px-4 py-2 flex items-center gap-1.5"><X size={13}/>Cancel</button>
                </div>
              : <button onClick={()=>setEditing(true)} className="btn-secondary flex items-center gap-2 text-sm px-4 py-2"><Edit3 size={13}/>Edit</button>
            }
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              [User,'Full Name','name',form.name,editing,<input className="input mt-1" value={form.name} onChange={set('name')}/>],
              [Mail,'Email','email',user?.email,false,<span className="text-sm" style={{color:'var(--text-secondary)'}}>{user?.email} <span style={{color:'var(--text-muted)',fontSize:'11px'}}>(read-only)</span></span>],
            ].map(([Ic,label,k,val,ed,inp])=>(
              <div key={k}>
                <p className="flex items-center gap-1.5 text-xs mb-1" style={{ color:'var(--text-muted)' }}><Ic size={10}/>{label}</p>
                {ed ? inp : <p className="text-sm" style={{ color:'var(--text-primary)' }}>{val}</p>}
              </div>
            ))}
            <div>
              <p className="flex items-center gap-1.5 text-xs mb-1" style={{ color:'var(--text-muted)' }}><Building2 size={10}/>Department</p>
              {editing
                ? <select className="select mt-1" value={form.department} onChange={set('department')}>
                    <option value="">None</option>
                    {DEPTS.map(d=><option key={d} value={d}>{d}</option>)}
                  </select>
                : <p className="text-sm" style={{ color:'var(--text-primary)' }}>{user?.department||'—'}</p>}
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-xs mb-1" style={{ color:'var(--text-muted)' }}><Hash size={10}/>Student ID</p>
              {editing
                ? <input className="input mt-1" value={form.studentId} onChange={set('studentId')} placeholder="CS2024001"/>
                : <p className="text-sm" style={{ color:'var(--text-primary)' }}>{user?.studentId||'—'}</p>}
            </div>
          </div>
          <div className="mt-5">
            <p className="text-xs mb-1" style={{ color:'var(--text-muted)' }}>Bio</p>
            {editing
              ? <textarea rows={3} className="input resize-none" value={form.bio} onChange={set('bio')} placeholder="Tell the community about yourself…"/>
              : <p className="text-sm" style={{ color:'var(--text-secondary)' }}>{user?.bio||'No bio added yet'}</p>}
          </div>
        </div>
      )}

      {tab==='security' && (
        <div className="card p-6 max-w-md">
          <h3 className="font-display font-semibold mb-6" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>Change Password</h3>
          <form onSubmit={changePassword} className="space-y-4">
            {[['currentPassword','Current Password'],['newPassword','New Password'],['confirmPassword','Confirm Password']].map(([k,l])=>(
              <div key={k}>
                <label className="label">{l}</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color:'var(--text-muted)' }}/>
                  <input type="password" className="input pl-10" value={pf[k]}
                    onChange={e=>setPf(p=>({...p,[k]:e.target.value}))} required/>
                </div>
              </div>
            ))}
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 text-sm">
              {saving?<Loader2 size={14} className="animate-spin"/>:<Lock size={14}/>} Update Password
            </button>
          </form>
        </div>
      )}

      {tab==='notifications' && (
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between p-5" style={{ borderBottom:'1px solid var(--border-color)' }}>
            <h3 className="font-display font-semibold" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>Notifications</h3>
            {unreadCount>0&&<button onClick={markAllRead} className="text-sm transition-colors" style={{ color:'var(--accent)' }}>Mark all read</button>}
          </div>
          {notifications.length===0 ? (
            <div className="p-14 text-center">
              <CheckCircle size={36} className="mx-auto mb-3" style={{ color:'var(--text-muted)' }}/>
              <p className="text-sm" style={{ color:'var(--text-secondary)' }}>All caught up — no notifications</p>
            </div>
          ) : (
            <div className="max-h-[600px] overflow-y-auto scrollbar-thin">
              {notifications.map(n=>(
                <button key={n._id} onClick={()=>markNotificationRead(n._id)}
                  className="w-full flex items-start gap-3 p-4 text-left transition-colors"
                  style={{ borderBottom:'1px solid var(--border-color)', background:!n.read?'rgba(233,30,140,0.04)':'transparent' }}
                  onMouseEnter={e=>e.currentTarget.style.background='var(--bg-elevated)'}
                  onMouseLeave={e=>e.currentTarget.style.background=!n.read?'rgba(233,30,140,0.04)':'transparent'}>
                  <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ background:!n.read?'var(--accent)':'transparent' }}/>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm leading-snug" style={{ color:n.read?'var(--text-secondary)':'var(--text-primary)' }}>{n.message}</p>
                    <p className="text-xs mt-1" style={{ color:'var(--text-muted)' }}>{formatDistanceToNow(new Date(n.createdAt),{addSuffix:true})}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default BookmarksPage

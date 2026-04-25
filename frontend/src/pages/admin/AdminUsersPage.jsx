import { useState, useEffect } from 'react'
import { adminAPI, categoryAPI } from '../../services/api'
import { TableSkeleton } from '../../components/common/Skeletons'
import { Users, Search, Shield, GraduationCap, BookOpen, ToggleLeft, ToggleRight, Trash2, ChevronLeft, ChevronRight, Loader2, Plus, Edit3, X, Save, Tag, Palette } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const roleMeta = {
  student:  { color:'#10b981', bg:'rgba(16,185,129,0.12)', border:'rgba(16,185,129,0.3)', Icon:GraduationCap },
  lecturer: { color:'#0ea5e9', bg:'rgba(14,165,233,0.12)', border:'rgba(14,165,233,0.3)', Icon:BookOpen       },
  admin:    { color:'#e91e8c', bg:'rgba(233,30,140,0.12)', border:'rgba(233,30,140,0.3)', Icon:Shield         },
}

// ─── Users Page ────────────────────────────────────────────────────────────────
export function AdminUsersPage() {
  const [users,  setUsers]  = useState([])
  const [loading,setLoading]= useState(true)
  const [pag,    setPag]    = useState({total:0,page:1,pages:1})
  const [page,   setPage]   = useState(1)
  const [search, setSearch] = useState('')
  const [role,   setRole]   = useState('')
  const [acting, setActing] = useState({})

  const load = () => {
    setLoading(true)
    adminAPI.getUsers({ page, limit:20, search:search||undefined, role:role||undefined })
      .then(r => { setUsers(r.data.users||[]); setPag(r.data.pagination||{}) })
      .catch(() => toast.error('Failed'))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [page, role])
  useEffect(() => { const t = setTimeout(load, 400); return () => clearTimeout(t) }, [search])

  const toggleActive = async (id, cur) => {
    setActing(p=>({...p,[id]:true}))
    try {
      await adminAPI.updateUser(id, { isActive: !cur })
      setUsers(p=>p.map(u=>u._id===id?{...u,isActive:!cur}:u))
      toast.success(`User ${!cur?'activated':'deactivated'}`)
    } catch (err) { toast.error(err.response?.data?.message||'Failed') }
    finally { setActing(p=>({...p,[id]:false})) }
  }

  const changeRole = async (id, r) => {
    try { await adminAPI.updateUser(id,{role:r}); setUsers(p=>p.map(u=>u._id===id?{...u,role:r}:u)); toast.success('Role updated') }
    catch { toast.error('Failed') }
  }

  const deleteUser = async (id) => {
    if (!confirm('Delete this user permanently?')) return
    try { await adminAPI.deleteUser(id); setUsers(p=>p.filter(u=>u._id!==id)); toast.success('Deleted') }
    catch (err) { toast.error(err.response?.data?.message||'Failed') }
  }

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
          <Users style={{ color:'var(--accent)' }} size={27}/> User Management
        </h1>
        <p className="text-sm" style={{ color:'var(--text-muted)' }}>{pag.total} registered users</p>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color:'var(--text-muted)' }}/>
          <input type="text" placeholder="Search users…" value={search} onChange={e=>setSearch(e.target.value)} className="input pl-10 text-sm w-64"/>
        </div>
        <select value={role} onChange={e=>{setRole(e.target.value);setPage(1)}}
          className="select text-sm w-auto" style={{ minWidth:'140px' }}>
          <option value="">All Roles</option>
          <option value="student">Students</option>
          <option value="lecturer">Lecturers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {loading ? <TableSkeleton rows={8}/> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom:'1px solid var(--border-color)' }}>
                  {['User','Role','Department','Joined','Status','Actions'].map(h=>(
                    <th key={h} className="text-left px-5 py-4 text-xs font-semibold uppercase tracking-wide whitespace-nowrap"
                      style={{ color:'var(--text-muted)', fontFamily:'Syne,sans-serif' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u,i)=>{
                  const m = roleMeta[u.role]||roleMeta.student
                  return (
                    <tr key={u._id} className="transition-colors"
                      style={{ borderBottom:i<users.length-1?'1px solid var(--border-color)':'none' }}
                      onMouseEnter={e=>e.currentTarget.style.background='var(--bg-elevated)'}
                      onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                            style={{ background:'linear-gradient(135deg,#e91e8c,#5563f5)', boxShadow:'0 0 10px rgba(233,30,140,0.25)' }}>
                            <span className="text-white font-bold text-xs" style={{ fontFamily:'Syne,sans-serif' }}>{u.name.charAt(0)}</span>
                          </div>
                          <div>
                            <p className="font-medium text-sm" style={{ color:'var(--text-primary)' }}>{u.name}</p>
                            <p className="text-xs" style={{ color:'var(--text-muted)' }}>{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <select value={u.role} onChange={e=>changeRole(u._id,e.target.value)}
                          className="badge cursor-pointer border focus:outline-none text-xs px-2 py-1"
                          style={{ background:m.bg, color:m.color, borderColor:m.border }}>
                          <option value="student">student</option>
                          <option value="lecturer">lecturer</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm max-w-[140px] truncate" style={{ color:'var(--text-secondary)' }}>{u.department||'—'}</p>
                        {u.studentId&&<p className="text-xs" style={{ color:'var(--text-muted)' }}>{u.studentId}</p>}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <p className="text-sm" style={{ color:'var(--text-secondary)' }}>{formatDistanceToNow(new Date(u.createdAt),{addSuffix:true})}</p>
                        {u.lastLogin&&<p className="text-xs" style={{ color:'var(--text-muted)' }}>Last: {formatDistanceToNow(new Date(u.lastLogin),{addSuffix:true})}</p>}
                      </td>
                      <td className="px-5 py-4">
                        <span className={u.isActive?'badge-success':'badge-error'}>{u.isActive?'Active':'Inactive'}</span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <button onClick={()=>toggleActive(u._id,u.isActive)} disabled={acting[u._id]}
                            className="p-2 rounded-lg transition-colors" style={{ color:'var(--text-muted)' }}
                            onMouseEnter={e=>e.currentTarget.style.color='#10b981'}
                            onMouseLeave={e=>e.currentTarget.style.color='var(--text-muted)'}>
                            {acting[u._id]?<Loader2 size={15} className="animate-spin"/>:u.isActive?<ToggleRight size={15}/>:<ToggleLeft size={15}/>}
                          </button>
                          <button onClick={()=>deleteUser(u._id)}
                            className="p-2 rounded-lg transition-colors" style={{ color:'var(--text-muted)' }}
                            onMouseEnter={e=>e.currentTarget.style.color='#ef4444'}
                            onMouseLeave={e=>e.currentTarget.style.color='var(--text-muted)'}>
                            <Trash2 size={14}/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {pag.pages>1&&(
            <div className="flex items-center justify-between px-5 py-3" style={{ borderTop:'1px solid var(--border-color)' }}>
              <p className="text-xs" style={{ color:'var(--text-muted)' }}>{((page-1)*20)+1}–{Math.min(page*20,pag.total)} of {pag.total}</p>
              <div className="flex gap-2">
                <button onClick={()=>setPage(p=>p-1)} disabled={page===1} className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1 disabled:opacity-40"><ChevronLeft size={13}/>Prev</button>
                <button onClick={()=>setPage(p=>p+1)} disabled={page===pag.pages} className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1 disabled:opacity-40">Next<ChevronRight size={13}/></button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Categories Page ────────────────────────────────────────────────────────────
const ICONS = ['📄','🎓','📋','🏛️','📰','⚙️','🔬','💻','📊','🌐','🧠','🔭']

export function AdminCategoriesPage() {
  const [cats,   setCats]   = useState([])
  const [loading,setLoading]= useState(true)
  const [modal,  setModal]  = useState(null)
  const [form,   setForm]   = useState({ name:'', description:'', icon:'📄', color:'#6366f1' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    categoryAPI.getAll()
      .then(r=>setCats(r.data.categories||[]))
      .catch(()=>toast.error('Failed'))
      .finally(()=>setLoading(false))
  }, [])

  const openCreate = () => { setForm({ name:'', description:'', icon:'📄', color:'#6366f1' }); setModal('create') }
  const openEdit   = c  => { setForm({ name:c.name, description:c.description||'', icon:c.icon||'📄', color:c.color||'#6366f1' }); setModal(c) }

  const save = async () => {
    if (!form.name.trim()) { toast.error('Name required'); return }
    setSaving(true)
    try {
      if (modal==='create') {
        const r = await categoryAPI.create(form)
        setCats(p=>[...p, r.data.category]); toast.success('Created!')
      } else {
        const r = await categoryAPI.update(modal._id, form)
        setCats(p=>p.map(c=>c._id===modal._id?{...c,...r.data.category}:c)); toast.success('Updated!')
      }
      setModal(null)
    } catch (err) { toast.error(err.response?.data?.message||'Failed') }
    finally { setSaving(false) }
  }

  const del = async (id) => {
    if (!confirm('Delete this category?')) return
    try { await categoryAPI.delete(id); setCats(p=>p.filter(c=>c._id!==id)); toast.success('Deleted') }
    catch (err) { toast.error(err.response?.data?.message||'Failed') }
  }

  return (
    <div className="page-container py-8 animate-fade-in max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl flex items-center gap-3 mb-1" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
            <Tag style={{ color:'var(--accent)' }} size={27}/> Categories
          </h1>
          <p className="text-sm" style={{ color:'var(--text-muted)' }}>{cats.length} categories</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={15}/> New Category
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({length:6}).map((_,i)=>(
            <div key={i} className="card p-5 flex gap-4 items-center">
              <div className="skeleton h-12 w-12 rounded-xl"/>
              <div className="flex-1 space-y-2"><div className="skeleton h-4 w-32 rounded"/><div className="skeleton h-3 w-48 rounded"/></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {cats.map(cat=>(
            <div key={cat._id} className="card-hover p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                style={{ background:`${cat.color}15`, border:`1px solid ${cat.color}28` }}>
                {cat.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-semibold" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>{cat.name}</h3>
                <p className="text-xs truncate mt-0.5" style={{ color:'var(--text-muted)' }}>{cat.description||'No description'}</p>
                <p className="text-xs mt-1" style={{ color:'var(--text-muted)' }}>{cat.documentCount||0} documents</p>
              </div>
              <div className="flex gap-1">
                <button onClick={()=>openEdit(cat)} className="p-2 rounded-lg transition-colors" style={{ color:'var(--text-muted)' }}
                  onMouseEnter={e=>e.currentTarget.style.color='var(--text-primary)'}
                  onMouseLeave={e=>e.currentTarget.style.color='var(--text-muted)'}>
                  <Edit3 size={14}/>
                </button>
                <button onClick={()=>del(cat._id)} className="p-2 rounded-lg transition-colors" style={{ color:'var(--text-muted)' }}
                  onMouseEnter={e=>e.currentTarget.style.color='#ef4444'}
                  onMouseLeave={e=>e.currentTarget.style.color='var(--text-muted)'}>
                  <Trash2 size={14}/>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal!==null&&(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={()=>setModal(null)}/>
          <div className="relative card p-6 w-full max-w-md animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-bold text-lg" style={{ color:'var(--text-primary)', fontFamily:'Syne,sans-serif' }}>
                {modal==='create'?'New Category':'Edit Category'}
              </h3>
              <button onClick={()=>setModal(null)} className="p-1.5 rounded-lg transition-colors" style={{ color:'var(--text-muted)' }}><X size={17}/></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label">Name</label>
                <input type="text" placeholder="Category name" value={form.name}
                  onChange={e=>setForm(p=>({...p,name:e.target.value}))} className="input"/>
              </div>
              <div>
                <label className="label">Description</label>
                <textarea rows={2} placeholder="Brief description…" value={form.description}
                  onChange={e=>setForm(p=>({...p,description:e.target.value}))} className="input resize-none"/>
              </div>
              <div>
                <label className="label">Icon</label>
                <div className="flex flex-wrap gap-2">
                  {ICONS.map(icon=>(
                    <button key={icon} type="button" onClick={()=>setForm(p=>({...p,icon}))}
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all"
                      style={{ border:`1px solid ${form.icon===icon?'var(--accent)':'var(--border-color)'}`, background:form.icon===icon?'rgba(233,30,140,0.15)':'var(--bg-elevated)' }}>
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label flex items-center gap-1.5"><Palette size={11}/> Colour</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={form.color} onChange={e=>setForm(p=>({...p,color:e.target.value}))}
                    className="w-10 h-10 rounded-lg cursor-pointer" style={{ background:'transparent', border:'none', padding:0 }}/>
                  <span className="text-sm font-mono" style={{ color:'var(--text-secondary)' }}>{form.color}</span>
                  <div className="w-8 h-8 rounded-lg" style={{ background:form.color }}/>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={save} disabled={saving} className="btn-primary flex items-center gap-2 text-sm flex-1 justify-center">
                {saving?<Loader2 size={14} className="animate-spin"/>:<Save size={14}/>}
                {modal==='create'?'Create':'Save'}
              </button>
              <button onClick={()=>setModal(null)} className="btn-secondary text-sm px-5">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminUsersPage

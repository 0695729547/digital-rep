import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { documentAPI, categoryAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2, Plus, Info } from 'lucide-react'
import toast from 'react-hot-toast'

const DEPTS = ['Computer Science & Engineering','Information Technology','Electronics & Telecommunications','Electrical Engineering','Mathematics & Statistics','Data Science & AI']
const DEGREE_LEVELS = [
  { value:'bachelor', label:'Bachelor Degree' },{ value:'master', label:'Master Degree' },
  { value:'phd', label:'PhD / Doctorate' },{ value:'diploma', label:'Diploma' },
  { value:'certificate', label:'Certificate' },{ value:'other', label:'Other' },
]
const LANGS = ['English','Swahili','French','Arabic','Other']
const CY    = new Date().getFullYear()
const YEARS = Array.from({ length: 20 }, (_, i) => CY - i)
const ACCEPT = {
  'application/pdf':['.pdf'],
  'application/msword':['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document':['.docx'],
  'application/vnd.ms-powerpoint':['.ppt'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation':['.pptx'],
  'application/vnd.ms-excel':['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':['.xlsx'],
  'text/plain':['.txt'],
}
const fileIcon = (mime) => {
  if (!mime) return { icon:'📁', color:'#8b5cf6', label:'File' }
  if (mime.includes('pdf'))         return { icon:'📄', color:'#ef4444', label:'PDF' }
  if (mime.includes('word')||mime.includes('msword')) return { icon:'📝', color:'#2563eb', label:'Word' }
  if (mime.includes('powerpoint')||mime.includes('presentation')) return { icon:'📊', color:'#ea580c', label:'PowerPoint' }
  if (mime.includes('excel')||mime.includes('spreadsheet')) return { icon:'📈', color:'#16a34a', label:'Excel' }
  if (mime.includes('text'))        return { icon:'📃', color:'#6b7280', label:'Text' }
  return { icon:'📁', color:'#8b5cf6', label:'Document' }
}
const FE = ({ msg }) => (
  <p className="flex items-center gap-1 text-xs mt-1.5" style={{ color:'#ef4444' }}>
    <AlertCircle size={11}/>{msg}
  </p>
)

export default function UploadPage() {
  const { user } = useAuth(); const navigate = useNavigate()
  const [cats, setCats] = useState([])
  const [file, setFile] = useState(null)
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [dupWarn, setDupWarn] = useState(null)
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({
    title:'', abstract:'', authors:[''], keywords:'', department:user?.department||'',
    category:'', year:String(CY), tags:'', language:'English',
    degreeLevel:'bachelor', supervisor:'', pages:'',
  })

  useEffect(() => { categoryAPI.getAll().then(r=>setCats(r.data.categories||[])).catch(()=>{}) }, [])

  const onDrop = useCallback((ok, bad) => {
    if (bad.length) { toast.error(bad[0]?.errors?.[0]?.message || 'File type not supported'); return }
    if (ok[0]) setFile(ok[0])
  }, [])
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept:ACCEPT, maxSize:100*1024*1024, multiple:false,
  })

  const set = k => e => { setForm(p=>({...p,[k]:e.target.value})); if(errors[k]) setErrors(p=>({...p,[k]:null})); if(k==='title') setDupWarn(null) }
  const setAuthor = (i,v) => setForm(p=>({...p,authors:p.authors.map((a,x)=>x===i?v:a)}))
  const addAuthor    = () => setForm(p=>({...p,authors:[...p.authors,'']}))
  const removeAuthor = i  => setForm(p=>({...p,authors:p.authors.filter((_,x)=>x!==i)}))

  const validate = () => {
    const e={}
    if (!form.title.trim())        e.title      = 'Title is required'
    if (!form.abstract.trim())     e.abstract   = 'Abstract is required'
    if (form.abstract.length < 80) e.abstract   = 'Abstract needs at least 80 characters'
    if (!form.authors[0]?.trim())  e.authors    = 'At least one author required'
    if (!form.department)          e.department = 'Department is required'
    if (!form.category)            e.category   = 'Category is required'
    if (!file)                     e.file       = 'Please upload a file'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) { toast.error('Please fix the errors'); return }
    setUploading(true); setProgress(0)
    const data = new FormData()
    data.append('file', file)
    data.append('title', form.title.trim())
    data.append('abstract', form.abstract.trim())
    form.authors.filter(Boolean).forEach(a => data.append('authors', a.trim()))
    data.append('keywords',    form.keywords)
    data.append('department',  form.department)
    data.append('category',    form.category)
    data.append('year',        form.year)
    data.append('tags',        form.tags)
    data.append('language',    form.language)
    data.append('degreeLevel', form.degreeLevel)
    if (form.supervisor) data.append('supervisor', form.supervisor)
    if (form.pages)      data.append('pages',      form.pages)
    try {
      const r = await documentAPI.uploadWithProgress(data, setProgress)
      toast.success('Uploaded! Awaiting admin approval.')
      navigate(`/documents/${r.data.document._id}`)
    } catch (err) {
      const d = err.response?.data
      if (d?.duplicate) { setDupWarn(d.duplicate); toast.error('Similar title already exists') }
      else toast.error(d?.message || 'Upload failed')
    } finally { setUploading(false); setProgress(0) }
  }

  const meta = file ? fileIcon(file.type) : null

  return (
    <div className="page-container py-8 max-w-4xl animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl mb-1" style={{color:'var(--text-primary)',fontFamily:'Syne,sans-serif'}}>Upload Research</h1>
        <p className="text-sm" style={{color:'var(--text-muted)'}}>Share your academic work · PDF, Word, PowerPoint, Excel, TXT supported (max 100 MB)</p>
      </div>

      <div className="flex items-start gap-3 p-4 rounded-xl mb-7" style={{background:'rgba(14,165,233,0.1)',border:'1px solid rgba(14,165,233,0.25)'}}>
        <Info size={15} className="mt-0.5 flex-shrink-0" style={{color:'#0ea5e9'}}/>
        <p className="text-sm" style={{color:'#7dd3fc'}}>Files are stored securely via Cloudinary. Your submission is reviewed before publishing. All file types are accepted as long as they contain academic content.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* File drop */}
        <div className="card p-6">
          <h2 className="font-display font-semibold text-base mb-4 flex items-center gap-2" style={{color:'var(--text-primary)',fontFamily:'Syne,sans-serif'}}>
            <Upload size={17} style={{color:'var(--accent)'}}/> Upload File
          </h2>
          {file ? (
            <div className="flex items-center gap-4 p-4 rounded-xl" style={{background:`${meta.color}10`,border:`1px solid ${meta.color}30`}}>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0" style={{background:`${meta.color}18`}}>{meta.icon}</div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate" style={{color:'var(--text-primary)'}}>{file.name}</p>
                <p className="text-xs mt-0.5" style={{color:'var(--text-muted)'}}>{meta.label} · {(file.size/1024/1024).toFixed(2)} MB</p>
              </div>
              <CheckCircle size={17} className="text-emerald-400 flex-shrink-0"/>
              <button type="button" onClick={()=>setFile(null)} className="p-1.5 rounded-lg transition-colors" style={{color:'var(--text-muted)'}} onMouseEnter={e=>e.currentTarget.style.color='#ef4444'} onMouseLeave={e=>e.currentTarget.style.color='var(--text-muted)'}><X size={15}/></button>
            </div>
          ) : (
            <div {...getRootProps()} className="rounded-xl p-10 text-center cursor-pointer transition-all"
              style={{border:`2px dashed ${isDragActive?'var(--accent)':errors.file?'#ef4444':'var(--border-color)'}`,background:isDragActive?'rgba(233,30,140,0.06)':'var(--bg-elevated)'}}>
              <input {...getInputProps()}/>
              <div className="w-14 h-14 rounded-xl mx-auto mb-4 flex items-center justify-center" style={{background:isDragActive?'rgba(233,30,140,0.15)':'var(--bg-surface)'}}>
                <Upload size={24} style={{color:isDragActive?'var(--accent)':'var(--text-muted)'}}/>
              </div>
              {isDragActive ? (
                <p className="font-display font-semibold" style={{color:'var(--accent)',fontFamily:'Syne,sans-serif'}}>Drop your file here!</p>
              ) : (<>
                <p className="font-display font-semibold mb-1" style={{color:'var(--text-primary)',fontFamily:'Syne,sans-serif'}}>Drag & drop your document</p>
                <p className="text-sm mb-3" style={{color:'var(--text-secondary)'}}>or <span style={{color:'var(--accent)'}}>browse files</span></p>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {['PDF','DOCX','PPTX','XLSX','TXT'].map(t=>(
                    <span key={t} className="text-xs px-2 py-0.5 rounded-md" style={{background:'var(--bg-surface)',color:'var(--text-muted)',border:'1px solid var(--border-color)'}}>{t}</span>
                  ))}
                </div>
                <p className="text-xs mt-2" style={{color:'var(--text-muted)'}}>Max 100 MB</p>
              </>)}
            </div>
          )}
          {errors.file && <FE msg={errors.file}/>}
          {uploading && progress > 0 && (
            <div className="mt-4">
              <div className="flex justify-between text-xs mb-1.5" style={{color:'var(--text-muted)'}}><span>Uploading to Cloudinary…</span><span>{progress}%</span></div>
              <div className="h-2 rounded-full overflow-hidden" style={{background:'var(--bg-surface)'}}>
                <div className="h-full rounded-full transition-all duration-300" style={{width:`${progress}%`,background:'var(--gradient-accent)'}}/>
              </div>
            </div>
          )}
        </div>

        {dupWarn && (
          <div className="flex items-start gap-3 p-4 rounded-xl" style={{background:'rgba(245,158,11,0.1)',border:'1px solid rgba(245,158,11,0.3)'}}>
            <AlertCircle size={15} className="mt-0.5 flex-shrink-0 text-amber-400"/>
            <div>
              <p className="font-medium text-sm text-amber-300">Similar document found</p>
              <p className="text-xs mt-0.5" style={{color:'#fcd34d99'}}>"{dupWarn.title}" already exists. Please ensure your submission is unique.</p>
            </div>
          </div>
        )}

        {/* Metadata */}
        <div className="card p-6">
          <h2 className="font-display font-semibold text-base mb-6 flex items-center gap-2" style={{color:'var(--text-primary)',fontFamily:'Syne,sans-serif'}}>
            <FileText size={17} style={{color:'var(--accent)'}}/> Document Information
          </h2>
          <div className="space-y-5">
            <div>
              <label className="label">Title <span style={{color:'#ef4444'}}>*</span></label>
              <input type="text" placeholder="Full title of your research" value={form.title} onChange={set('title')} className="input" style={errors.title?{borderColor:'rgba(239,68,68,0.5)'}:{}}/>
              {errors.title && <FE msg={errors.title}/>}
            </div>
            <div>
              <label className="label">Abstract <span style={{color:'#ef4444'}}>*</span> <span className="font-normal" style={{color:'var(--text-muted)'}}>({form.abstract.length}/5000)</span></label>
              <textarea rows={6} placeholder="Comprehensive abstract (min 80 characters)…" value={form.abstract} onChange={set('abstract')} className="input resize-none" style={errors.abstract?{borderColor:'rgba(239,68,68,0.5)'}:{}}/>
              {errors.abstract && <FE msg={errors.abstract}/>}
            </div>
            <div>
              <label className="label">Authors <span style={{color:'#ef4444'}}>*</span></label>
              <div className="space-y-2">
                {form.authors.map((a,i)=>(
                  <div key={i} className="flex gap-2">
                    <input type="text" placeholder={`Author ${i+1} full name`} value={a} onChange={e=>setAuthor(i,e.target.value)} className="input flex-1" style={errors.authors&&i===0?{borderColor:'rgba(239,68,68,0.5)'}:{}}/>
                    {form.authors.length>1&&<button type="button" onClick={()=>removeAuthor(i)} className="p-3 rounded-xl transition-colors" style={{background:'var(--bg-elevated)',border:'1px solid var(--border-color)',color:'var(--text-muted)'}}><X size={15}/></button>}
                  </div>
                ))}
              </div>
              {errors.authors && <FE msg={errors.authors}/>}
              {form.authors.length<10&&<button type="button" onClick={addAuthor} className="mt-2 flex items-center gap-1.5 text-sm" style={{color:'var(--accent)'}}><Plus size={14}/>Add author</button>}
            </div>
            <div>
              <label className="label">Keywords <span className="font-normal" style={{color:'var(--text-muted)'}}>(comma-separated)</span></label>
              <input type="text" placeholder="e.g. machine learning, neural networks, NLP" value={form.keywords} onChange={set('keywords')} className="input"/>
            </div>
            {/* Row 1 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Department <span style={{color:'#ef4444'}}>*</span></label>
                <select value={form.department} onChange={set('department')} className="select" style={errors.department?{borderColor:'rgba(239,68,68,0.5)'}:{}}>
                  <option value="">Select dept.</option>
                  {DEPTS.map(d=><option key={d} value={d}>{d}</option>)}
                </select>
                {errors.department && <FE msg={errors.department}/>}
              </div>
              <div>
                <label className="label">Category <span style={{color:'#ef4444'}}>*</span></label>
                <select value={form.category} onChange={set('category')} className="select" style={errors.category?{borderColor:'rgba(239,68,68,0.5)'}:{}}>
                  <option value="">Select type</option>
                  {cats.map(c=><option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
                </select>
                {errors.category && <FE msg={errors.category}/>}
              </div>
              <div>
                <label className="label">Year</label>
                <select value={form.year} onChange={set('year')} className="select">
                  {YEARS.map(y=><option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>
            {/* Row 2 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Degree Level <span style={{color:'#ef4444'}}>*</span></label>
                <select value={form.degreeLevel} onChange={set('degreeLevel')} className="select">
                  {DEGREE_LEVELS.map(d=><option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Supervisor <span className="font-normal" style={{color:'var(--text-muted)'}}>(optional)</span></label>
                <input type="text" placeholder="Dr. Jane Smith" value={form.supervisor} onChange={set('supervisor')} className="input"/>
              </div>
              <div>
                <label className="label">Pages <span className="font-normal" style={{color:'var(--text-muted)'}}>(optional)</span></label>
                <input type="number" placeholder="e.g. 85" min="1" value={form.pages} onChange={set('pages')} className="input"/>
              </div>
            </div>
            {/* Row 3 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Tags <span className="font-normal" style={{color:'var(--text-muted)'}}>(optional)</span></label>
                <input type="text" placeholder="e.g. AI, IoT, Tanzania" value={form.tags} onChange={set('tags')} className="input"/>
              </div>
              <div>
                <label className="label">Language</label>
                <select value={form.language} onChange={set('language')} className="select">
                  {LANGS.map(l=><option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button type="submit" disabled={uploading} className="btn-primary flex items-center gap-2 px-8 py-3">
            {uploading ? <><Loader2 size={17} className="animate-spin"/>Uploading…</> : <><Upload size={17}/>Submit for Review</>}
          </button>
          <button type="button" onClick={()=>navigate(-1)} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  )
}

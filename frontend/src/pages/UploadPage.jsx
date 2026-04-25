import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { documentAPI, categoryAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2, Plus, Info } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const DEPTS = ['Computer Science & Engineering','Information Technology','Electronics & Telecommunications','Electrical Engineering','Mathematics & Statistics','Data Science & AI']
const CY    = new Date().getFullYear()
const YEARS = Array.from({ length: 15 }, (_, i) => CY - i)

export default function UploadPage() {
  const { user } = useAuth()
  const navigate  = useNavigate()
  const [cats,      setCats]      = useState([])
  const [file,      setFile]      = useState(null)
  const [progress,  setProgress]  = useState(0)
  const [uploading, setUploading] = useState(false)
  const [dupWarn,   setDupWarn]   = useState(null)
  const [errors,    setErrors]    = useState({})
  const [form, setForm] = useState({
    title:'', abstract:'', authors:[''], keywords:'', department: user?.department || '',
    category:'', year: String(CY), tags:'', language:'English',
  })

  useEffect(() => { categoryAPI.getAll().then(r => setCats(r.data.categories || [])).catch(() => {}) }, [])

  const onDrop = useCallback((ok, bad) => {
    if (bad.length) { toast.error('Only PDF files allowed (max 50MB)'); return }
    setFile(ok[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'application/pdf': ['.pdf'] }, maxSize: 50*1024*1024, multiple: false,
  })

  const set = k => e => { setForm(p => ({ ...p, [k]: e.target.value })); if (errors[k]) setErrors(p => ({ ...p, [k]: null })) }
  const setAuthor = (i, v) => setForm(p => ({ ...p, authors: p.authors.map((a, idx) => idx === i ? v : a) }))
  const addAuthor    = () => setForm(p => ({ ...p, authors: [...p.authors, ''] }))
  const removeAuthor = i  => setForm(p => ({ ...p, authors: p.authors.filter((_, idx) => idx !== i) }))

  const validate = () => {
    const e = {}
    if (!form.title.trim())     e.title    = 'Title is required'
    if (!form.abstract.trim())  e.abstract = 'Abstract is required'
    if (form.abstract.length < 100) e.abstract = 'Abstract must be at least 100 characters'
    if (!form.authors[0]?.trim()) e.authors = 'At least one author required'
    if (!form.department)       e.department = 'Department is required'
    if (!form.category)         e.category   = 'Category is required'
    if (!file)                  e.file       = 'Please upload a PDF file'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) { toast.error('Please fix the errors below'); return }
    setUploading(true); setProgress(0)
    const data = new FormData()
    data.append('file', file)
    data.append('title', form.title.trim())
    data.append('abstract', form.abstract.trim())
    form.authors.filter(Boolean).forEach(a => data.append('authors', a.trim()))
    data.append('keywords', form.keywords)
    data.append('department', form.department)
    data.append('category', form.category)
    data.append('year', form.year)
    data.append('tags', form.tags)
    data.append('language', form.language)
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

  const FieldError = ({ msg }) => (
    <p className="flex items-center gap-1 text-xs mt-1.5" style={{ color: '#ef4444' }}>
      <AlertCircle size={11} />{msg}
    </p>
  )

  return (
    <div className="page-container py-8 max-w-4xl animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl mb-1" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>Upload Research</h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Share your academic work with the CoICT community</p>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 p-4 rounded-xl mb-8"
        style={{ background: 'rgba(14,165,233,0.1)', border: '1px solid rgba(14,165,233,0.3)' }}>
        <Info size={15} className="mt-0.5 flex-shrink-0" style={{ color: '#0ea5e9' }} />
        <p className="text-sm" style={{ color: '#7dd3fc' }}>
          Submissions are reviewed by an admin before publishing. Ensure your document meets CoICT's research standards.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-7">
        {/* File drop */}
        <div className="card p-6">
          <h2 className="font-display font-semibold text-base mb-4 flex items-center gap-2"
            style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
            <Upload size={17} style={{ color: 'var(--accent)' }} /> Upload PDF File
          </h2>
          {file ? (
            <div className="flex items-center gap-4 p-4 rounded-xl" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)' }}>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(16,185,129,0.15)' }}>
                <FileText size={22} className="text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate" style={{ color: 'var(--text-primary)' }}>{file.name}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{(file.size/1024/1024).toFixed(2)} MB · PDF</p>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle size={17} className="text-emerald-400" />
                <button type="button" onClick={() => setFile(null)}
                  className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }}
                  onMouseEnter={e => e.currentTarget.style.color='#ef4444'}
                  onMouseLeave={e => e.currentTarget.style.color='var(--text-muted)'}>
                  <X size={15} />
                </button>
              </div>
            </div>
          ) : (
            <div {...getRootProps()} className="rounded-xl p-10 text-center cursor-pointer transition-all"
              style={{
                border: `2px dashed ${isDragActive ? 'var(--accent)' : errors.file ? '#ef4444' : 'var(--border-color)'}`,
                background: isDragActive ? 'rgba(233,30,140,0.06)' : 'var(--bg-elevated)',
              }}>
              <input {...getInputProps()} />
              <div className="w-14 h-14 rounded-xl mx-auto mb-4 flex items-center justify-center"
                style={{ background: isDragActive ? 'rgba(233,30,140,0.15)' : 'var(--bg-surface)' }}>
                <Upload size={24} style={{ color: isDragActive ? 'var(--accent)' : 'var(--text-muted)' }} />
              </div>
              {isDragActive ? (
                <p className="font-display font-semibold" style={{ color: 'var(--accent)', fontFamily: 'Syne,sans-serif' }}>Drop your PDF here!</p>
              ) : (
                <>
                  <p className="font-display font-semibold mb-1" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>Drag & drop your PDF</p>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>or <span style={{ color: 'var(--accent)' }}>browse files</span></p>
                  <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>PDF only · Max 50 MB</p>
                </>
              )}
            </div>
          )}
          {errors.file && <FieldError msg={errors.file} />}
          {uploading && progress > 0 && (
            <div className="mt-4">
              <div className="flex justify-between text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
                <span>Uploading…</span><span>{progress}%</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-surface)' }}>
                <div className="h-full rounded-full transition-all duration-300" style={{ width: `${progress}%`, background: 'linear-gradient(135deg,#e91e8c,#5563f5)' }} />
              </div>
            </div>
          )}
        </div>

        {/* Duplicate warning */}
        {dupWarn && (
          <div className="flex items-start gap-3 p-4 rounded-xl" style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)' }}>
            <AlertCircle size={15} className="mt-0.5 flex-shrink-0 text-amber-400" />
            <div>
              <p className="font-medium text-sm text-amber-300">Similar document found</p>
              <p className="text-xs mt-0.5 text-amber-400/80">"{dupWarn.title}" already exists. Please verify your submission is unique.</p>
            </div>
          </div>
        )}

        {/* Metadata */}
        <div className="card p-6">
          <h2 className="font-display font-semibold text-base mb-6 flex items-center gap-2"
            style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
            <FileText size={17} style={{ color: 'var(--accent)' }} /> Document Information
          </h2>
          <div className="space-y-5">
            <div>
              <label className="label">Title <span style={{ color: '#ef4444' }}>*</span></label>
              <input type="text" placeholder="Full title of your research" value={form.title} onChange={set('title')}
                className="input" style={errors.title ? { borderColor: 'rgba(239,68,68,0.5)' } : {}} />
              {errors.title && <FieldError msg={errors.title} />}
            </div>
            <div>
              <label className="label">Abstract <span style={{ color: '#ef4444' }}>*</span>
                <span className="ml-2 font-normal" style={{ color: 'var(--text-muted)' }}>({form.abstract.length}/5000)</span>
              </label>
              <textarea rows={6} placeholder="Comprehensive abstract (min 100 characters)…" value={form.abstract} onChange={set('abstract')}
                className="input resize-none" style={errors.abstract ? { borderColor: 'rgba(239,68,68,0.5)' } : {}} />
              {errors.abstract && <FieldError msg={errors.abstract} />}
            </div>
            <div>
              <label className="label">Authors <span style={{ color: '#ef4444' }}>*</span></label>
              <div className="space-y-2">
                {form.authors.map((a, i) => (
                  <div key={i} className="flex gap-2">
                    <input type="text" placeholder={`Author ${i+1} full name`} value={a} onChange={e => setAuthor(i, e.target.value)}
                      className="input flex-1" style={errors.authors && i === 0 ? { borderColor: 'rgba(239,68,68,0.5)' } : {}} />
                    {form.authors.length > 1 && (
                      <button type="button" onClick={() => removeAuthor(i)}
                        className="p-3 rounded-xl transition-colors" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                        <X size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {errors.authors && <FieldError msg={errors.authors} />}
              {form.authors.length < 10 && (
                <button type="button" onClick={addAuthor}
                  className="mt-2 flex items-center gap-1.5 text-sm transition-colors" style={{ color: 'var(--accent)' }}>
                  <Plus size={14} /> Add author
                </button>
              )}
            </div>
            <div>
              <label className="label">Keywords <span className="font-normal" style={{ color: 'var(--text-muted)' }}>(comma-separated)</span></label>
              <input type="text" placeholder="e.g. machine learning, neural networks, NLP"
                value={form.keywords} onChange={set('keywords')} className="input" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Department <span style={{ color: '#ef4444' }}>*</span></label>
                <select value={form.department} onChange={set('department')} className="select"
                  style={errors.department ? { borderColor: 'rgba(239,68,68,0.5)' } : {}}>
                  <option value="">Select dept.</option>
                  {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                {errors.department && <FieldError msg={errors.department} />}
              </div>
              <div>
                <label className="label">Category <span style={{ color: '#ef4444' }}>*</span></label>
                <select value={form.category} onChange={set('category')} className="select"
                  style={errors.category ? { borderColor: 'rgba(239,68,68,0.5)' } : {}}>
                  <option value="">Select type</option>
                  {cats.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
                </select>
                {errors.category && <FieldError msg={errors.category} />}
              </div>
              <div>
                <label className="label">Year</label>
                <select value={form.year} onChange={set('year')} className="select">
                  {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Tags <span className="font-normal" style={{ color: 'var(--text-muted)' }}>(optional)</span></label>
                <input type="text" placeholder="e.g. AI, IoT, Healthcare"
                  value={form.tags} onChange={set('tags')} className="input" />
              </div>
              <div>
                <label className="label">Language</label>
                <select value={form.language} onChange={set('language')} className="select">
                  {['English','Swahili','French','Arabic'].map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button type="submit" disabled={uploading} className="btn-primary flex items-center gap-2 px-8">
            {uploading ? <><Loader2 size={17} className="animate-spin" /> Uploading…</> : <><Upload size={17} /> Submit for Review</>}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  )
}

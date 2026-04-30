import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTextToSpeech } from '../hooks/useVoice'
import {
  HelpCircle, ChevronDown, ChevronUp, Search, Send,
  Volume2, VolumeX, Bot, User, Loader2, Wifi, WifiOff,
  Phone, Mail, MapPin, MessageCircle, RefreshCw, Mic, MicOff,
} from 'lucide-react'
import { useVoiceSearch } from '../hooks/useVoice'

/* ═══════════════════════════════════════════════════════════
   COMPREHENSIVE KNOWLEDGE BASE about CoICT Repository
   ═══════════════════════════════════════════════════════════ */
const SYSTEM_PROMPT = `You are CoICT Assistant — the official AI helper for the CoICT Digital Repository System at the College of Information and Communication Technology (CoICT), University of Dar es Salaam (UDSM), Tanzania.

ABOUT THE PLATFORM:
The CoICT Digital Repository is a modern academic research management platform that allows students, lecturers, and administrators to upload, manage, search, discover, and analyse academic research documents. It was built specifically for CoICT - UDSM.

ABOUT CoICT:
- Full name: College of Information and Communication Technology
- Part of: University of Dar es Salaam (UDSM), Tanzania
- Location: Dar es Salaam, Tanzania
- Website: https://www.coict.udsm.ac.tz
- Mission: To advance education, research and public service in ICT
- CoICT offers programmes in Computer Science, Information Technology, Electronics & Telecommunications, and more

DEPARTMENTS:
1. Computer Science & Engineering (CS&E)
2. Information Technology (IT)  
3. Electronics & Telecommunications Engineering (ETE)
4. Electrical Engineering (EE)
5. Mathematics & Statistics
6. Data Science & Artificial Intelligence

USER ROLES & PERMISSIONS:
- STUDENT: Can upload papers, search/discover documents, bookmark papers, download approved documents, view personal statistics, get AI recommendations
- LECTURER: All student permissions + supervise student submissions in their department only, manage review queue, access research analytics, generate and export reports (CSV)
- ADMIN: Full system control — approve/reject any submission, manage all users (roles, activation), manage document categories, view comprehensive system analytics, generate system-wide reports
- GUEST: Can browse and read documents only. Cannot upload, download, bookmark, or access personal features. Can use voice search and AI help.

DOCUMENT MANAGEMENT:
- Supported file types: PDF, DOCX, DOC, PPTX, PPT, XLSX, XLS, TXT
- Maximum file size: 100 MB
- Files stored securely via Cloudinary CDN
- Metadata: title, abstract, authors, keywords, department, category, degree level, year, supervisor, language, tags
- Degree levels: Bachelor, Master, PhD/Doctorate, Diploma, Certificate, Other
- Approval workflow: Submit → Admin/Lecturer reviews → Approved/Rejected
- Authors can edit metadata, hide from public, or delete their own submissions
- Lecturers can approve/reject/manage submissions in their department only
- Admins can manage all submissions

SEARCH & DISCOVERY:
- Full-text search across title, abstract, authors, keywords
- Advanced filters: department, category, year range, degree level, language, supervisor, keyword
- Voice search using browser microphone (Chrome/Edge)
- Sort by: newest, oldest, most viewed, most downloaded, title A-Z
- AI-powered recommendations based on viewing history
- Trending topics extracted from popular documents

SPECIAL FEATURES:
- Document Reader: Text-to-speech for any document abstract — play, pause, stop, repeat section, adjustable speed
- Voice Search: Speak your search query using the microphone button
- Dark/Light Mode: Toggle via sun/moon icon in sidebar
- Guest Mode: Browse without account, click "Continue as Guest" on login page
- Notifications: In-app real-time alerts for approvals, rejections, new content
- Statistics: Personal analytics dashboard showing views, downloads, approval rate
- Reports: CSV export with date range filtering for lecturers and admins

TECHNICAL DETAILS:
- Frontend: React 18 + Vite + Tailwind CSS
- Backend: Node.js + Express.js  
- Database: MongoDB with Mongoose
- Storage: Cloudinary for files
- Authentication: JWT tokens
- API: RESTful

CONTACT & SUPPORT:
- Email: repository@coict.ac.tz
- Alternative: ict@udsm.ac.tz
- Phone: +255 22 2410568
- Physical address: CoICT Building, University of Dar es Salaam, Dar es Salaam, Tanzania
- Support hours: Monday–Friday, 8:00 AM – 5:00 PM EAT

IMPORTANT INSTRUCTIONS:
- Answer questions about the platform, CoICT, research, and academic topics
- Be helpful, friendly, and concise
- If you don't know something specific, admit it honestly
- For technical issues not described above, direct users to the contact centre
- Always respond in the same language the user writes in (English or Swahili)
- Keep responses focused and under 200 words unless a detailed explanation is needed
- Never make up information about specific people, documents, or data not in this context`

/* ═══════════════════════════════════════════════════════════
   FAQ DATA
   ═══════════════════════════════════════════════════════════ */
const FAQ = [
  {
    cat: '🚀 Getting Started', items: [
      { q: 'What is the CoICT Digital Repository?', a: 'The CoICT Digital Repository is the official academic research platform for the College of Information and Communication Technology (CoICT) at the University of Dar es Salaam. It lets students, lecturers, and staff upload, discover, and manage research papers, theses, and project reports.' },
      { q: 'Do I need an account to use the platform?', a: 'No! You can browse and read documents as a guest by clicking "Continue as Guest" on the login page. However, you need an account to upload papers, download documents, bookmark content, or access personal features.' },
      { q: 'How do I create an account?', a: 'Click "Create one" on the login page or go to /register. Fill in your name, email, password, role (Student or Lecturer), and department. Your account is created instantly.' },
    ]
  },
  {
    cat: '📄 Uploading Documents', items: [
      { q: 'What file formats can I upload?', a: 'The platform supports PDF, Word (DOC/DOCX), PowerPoint (PPT/PPTX), Excel (XLS/XLSX), and plain text (TXT) files. Maximum size is 100 MB per file. Files are stored securely on Cloudinary.' },
      { q: 'How long does approval take?', a: 'Admin or lecturer review typically takes 1–3 business days. You receive an in-app notification once your document is approved or rejected. Check "My Submissions" to monitor status.' },
      { q: 'Can I edit or delete my submission?', a: 'Yes! On any of your documents, you can: Edit metadata (title, abstract, keywords, supervisor), Hide the document from public view temporarily, or Delete it permanently. Use the "Manage Document" panel on the document detail page.' },
      { q: 'What is the Degree Level field?', a: 'Degree Level categorises your research as Bachelor, Master, PhD/Doctorate, Diploma, Certificate, or Other. This helps users filter search results by academic level and is required for submission.' },
    ]
  },
  {
    cat: '🔍 Search & Discovery', items: [
      { q: 'How do I use voice search?', a: 'Click the "Voice" button in the search bar (microphone icon). Allow microphone access when prompted, then speak your search query clearly. Your speech is automatically transcribed and searched. Supported in Chrome and Edge browsers.' },
      { q: 'What are the advanced search filters?', a: 'Beyond basic text search, you can filter by: Department, Category, Degree Level (Bachelor/Master/PhD), Year range (from–to), Language, Supervisor name, and exact Keyword. Click "Filters" then "Advanced Filters" to access all options.' },
      { q: 'How does the recommendation system work?', a: 'The platform tracks which documents you view and analyses their keywords, categories, and department. It then surfaces similar content you haven\'t seen yet. New users see the most popular documents until history builds up.' },
    ]
  },
  {
    cat: '🎓 Roles & Permissions', items: [
      { q: 'What can a Lecturer do that a Student cannot?', a: 'Lecturers have full student access plus: supervise student submissions in their own department only, a Review Queue to approve/reject papers, Research Analytics with charts and trends, and the ability to generate and export CSV reports with date filtering.' },
      { q: 'What does an Admin control?', a: 'Admins have complete system access: approve/reject any submission from any department, manage all users (change roles, activate/deactivate, delete), create and manage document categories, view system-wide analytics, and generate comprehensive reports.' },
      { q: 'Can a Lecturer manage submissions from other departments?', a: 'No. Lecturers can only view and manage submissions within their own department. This is enforced by the system. Admins can manage all departments.' },
    ]
  },
  {
    cat: '🔊 Accessibility Features', items: [
      { q: 'How does the document reader work?', a: 'On any document detail page, click the "Read Aloud" button. A floating reader panel appears with play/pause/stop controls, a repeat-current-section button, and a speed slider (0.5× to 2×). You can also select different voices if multiple English voices are available in your browser.' },
      { q: 'How do I switch between dark and light mode?', a: 'Click the sun (☀️) or moon (🌙) icon in the top of the sidebar, or in the mobile header. Your preference is automatically saved and remembered for future visits.' },
      { q: 'Is voice search available for guests?', a: 'Yes! Voice search and the document reader are available to all users including guests. You just need a browser that supports the Web Speech API (Chrome or Edge recommended).' },
    ]
  },
  {
    cat: '🛡️ Privacy & Security', items: [
      { q: 'Is my uploaded research safe?', a: 'Yes. All files are stored on Cloudinary with secure URLs. Passwords are hashed using bcrypt with 12 salt rounds. JWT tokens secure API access. Rate limiting protects against abuse.' },
      { q: 'Can I hide my document without deleting it?', a: 'Yes! On your document\'s detail page, use "Manage Document" → "Hide from Public". Your document becomes invisible to others but is preserved in the system. You can make it visible again at any time.' },
    ]
  },
]

/* ─── Accordion FAQ item ──────────────────────────────────────────────────── */
function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ borderBottom: '1px solid var(--border-color)' }}>
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-4 text-left gap-4 transition-colors"
        style={{ color: 'var(--text-primary)' }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
        onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-primary)' }}>
        <span className="font-medium text-sm">{q}</span>
        {open ? <ChevronUp size={15} style={{ color: 'var(--accent)', flexShrink: 0 }} />
               : <ChevronDown size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />}
      </button>
      {open && (
        <div className="pb-4 pr-6 animate-fade-in">
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{a}</p>
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   AI CHAT COMPONENT
   ═══════════════════════════════════════════════════════════ */
// function AIChat() {
//   const [messages, setMessages] = useState([
//     { role: 'assistant', text: 'Hello! I\'m the CoICT Repository Assistant. Ask me anything about the platform, CoICT, or how to use any feature. I can also answer in Swahili! 🎓' }
//   ])
//   const [input,    setInput]    = useState('')
//   const [loading,  setLoading]  = useState(false)
//   const [error,    setError]    = useState(null)
//   const [voiceMode, setVoiceMode] = useState(false)
//   const bottomRef  = useRef(null)
//   const inputRef   = useRef(null)

//   const { speaking, speak, stop: stopSpeech } = useTextToSpeech()
//   const { listening, start: startVoice, stop: stopVoice, transcript, supported: voiceSupported } = useVoiceSearch({
//     onResult: (text) => { setInput(text); setTimeout(() => sendMessage(text), 300) }
//   })

//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
//   }, [messages, loading])

//   useEffect(() => {
//     if (transcript) setInput(transcript)
//   }, [transcript])

//   const sendMessage = async (text) => {
//     const msg = (text || input).trim()
//     if (!msg) return

//     setInput('')
//     setError(null)
//     setMessages(prev => [...prev, { role: 'user', text: msg }])
//     setLoading(true)

//     try {
//       const history = messages.slice(-10).map(m => ({
//         role: m.role === 'assistant' ? 'assistant' : 'user',
//         content: m.text,
//       }))
//       history.push({ role: 'user', content: msg })

//       const response = await fetch('https://api.anthropic.com/v1/messages', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           model: 'claude-sonnet-4-20250514',
//           max_tokens: 512,
//           system: SYSTEM_PROMPT,
//           messages: history,
//         }),
//       })

//       if (!response.ok) {
//         const errData = await response.json().catch(() => ({}))
//         if (response.status === 0 || !navigator.onLine) {
//           throw new Error('NETWORK_ERROR')
//         }
//         throw new Error(errData.error?.message || `Error ${response.status}`)
//       }

//       const data  = await response.json()
//       const reply = data.content?.[0]?.text || 'I could not generate a response. Please try again.'

//       setMessages(prev => [...prev, { role: 'assistant', text: reply }])

//       if (voiceMode) speak(reply)

//     } catch (err) {
//       const isNetwork = err.message === 'NETWORK_ERROR' || !navigator.onLine || err.message?.includes('fetch')
//       const errorText = isNetwork
//         ? 'Network error — please check your internet connection and try again.'
//         : err.message?.includes('not found') || err.message?.includes('404')
//           ? 'I couldn\'t find a specific answer to that question. For detailed assistance, please contact our support team at repository@coict.ac.tz or call +255 22 2410568.'
//           : `Error: ${err.message}`

//       setError(errorText)
//       setMessages(prev => [...prev, {
//         role: 'assistant',
//         text: isNetwork
//           ? '⚠️ I\'m having trouble connecting. Please check your internet and try again.'
//           : `I apologise — I encountered an issue. For direct help, please reach out to our support team:\n📧 repository@coict.ac.tz\n📞 +255 22 2410568`,
//         isError: true,
//       }])
//     } finally {
//       setLoading(false)
//       inputRef.current?.focus()
//     }
//   }

//   const handleKeyDown = (e) => {
//     if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
//   }

//   return (
//     <div className="flex flex-col h-full" style={{ maxHeight: '600px' }}>
//       {/* Chat header */}
//       <div className="flex items-center justify-between p-4 flex-shrink-0"
//         style={{ borderBottom: '1px solid var(--border-color)' }}>
//         <div className="flex items-center gap-2">
//           <div className="w-8 h-8 rounded-xl flex items-center justify-center"
//             style={{ background: 'linear-gradient(135deg,#e91e8c,#5563f5)' }}>
//             <Bot size={16} className="text-white" />
//           </div>
//           <div>
//             <p className="font-display font-semibold text-sm"
//               style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
//               CoICT Assistant
//             </p>
//             <div className="flex items-center gap-1">
//               <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
//               <span className="text-xs" style={{ color: 'var(--text-muted)' }}>AI-powered · Online</span>
//             </div>
//           </div>
//         </div>
//         <div className="flex items-center gap-2">
//           {/* Voice response toggle */}
//           <button onClick={() => setVoiceMode(o => !o)}
//             className="p-2 rounded-lg transition-all text-xs flex items-center gap-1"
//             style={{
//               background: voiceMode ? 'rgba(233,30,140,0.12)' : 'var(--bg-elevated)',
//               border: `1px solid ${voiceMode ? 'rgba(233,30,140,0.35)' : 'var(--border-color)'}`,
//               color: voiceMode ? 'var(--accent)' : 'var(--text-muted)',
//             }}
//             title="Toggle voice responses">
//             {voiceMode ? <Volume2 size={13} /> : <VolumeX size={13} />}
//           </button>
//           {/* Stop speech */}
//           {speaking && (
//             <button onClick={stopSpeech}
//               className="p-2 rounded-lg text-xs"
//               style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444' }}>
//               <VolumeX size={13} />
//             </button>
//           )}
//         </div>
//       </div>

//       {/* Messages */}
//       <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin" style={{ minHeight: 0 }}>
//         {messages.map((msg, i) => (
//           <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
//             <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
//               msg.role === 'user'
//                 ? 'bg-gradient-to-br from-accent to-accent2'
//                 : msg.isError ? 'bg-red-500/20' : 'bg-gradient-to-br from-purple-600 to-blue-600'
//             }`} style={{
//               background: msg.role === 'user'
//                 ? 'linear-gradient(135deg,#e91e8c,#5563f5)'
//                 : msg.isError ? 'rgba(239,68,68,0.15)' : 'linear-gradient(135deg,#8b5cf6,#5563f5)',
//             }}>
//               {msg.role === 'user'
//                 ? <User size={13} className="text-white" />
//                 : <Bot size={13} className={msg.isError ? 'text-red-400' : 'text-white'} />}
//             </div>
//             <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
//               msg.role === 'user' ? 'rounded-tr-none' : 'rounded-tl-none'
//             }`} style={{
//               background: msg.role === 'user'
//                 ? 'linear-gradient(135deg,#e91e8c,#5563f5)'
//                 : msg.isError ? 'rgba(239,68,68,0.08)' : 'var(--bg-elevated)',
//               color: msg.role === 'user' ? '#fff' : msg.isError ? '#fca5a5' : 'var(--text-primary)',
//               border: msg.role === 'user' ? 'none' : `1px solid ${msg.isError ? 'rgba(239,68,68,0.25)' : 'var(--border-color)'}`,
//             }}>
//               {msg.text}
//             </div>
//           </div>
//         ))}
//         {loading && (
//           <div className="flex gap-3">
//             <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
//               style={{ background: 'linear-gradient(135deg,#8b5cf6,#5563f5)' }}>
//               <Bot size={13} className="text-white" />
//             </div>
//             <div className="px-4 py-3 rounded-2xl rounded-tl-none"
//               style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}>
//               <div className="flex gap-1 items-center py-1">
//                 {[0,1,2].map(i => (
//                   <span key={i} className="w-2 h-2 rounded-full animate-bounce"
//                     style={{ background: 'var(--accent)', animationDelay: `${i*0.15}s` }} />
//                 ))}
//               </div>
//             </div>
//           </div>
//         )}
//         <div ref={bottomRef} />
//       </div>

//       {/* Input area */}
//       <div className="p-4 flex-shrink-0" style={{ borderTop: '1px solid var(--border-color)' }}>
//         {/* Voice input feedback */}
//         {listening && (
//           <div className="flex items-center gap-2 p-2 rounded-xl mb-2 text-xs"
//             style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5' }}>
//             <div className="flex gap-0.5">{[1,2,3].map(i=>(
//               <span key={i} className="w-0.5 rounded-full bg-red-400 animate-pulse"
//                 style={{ height: `${6+i*3}px`, animationDelay: `${i*0.1}s` }} />
//             ))}</div>
//             Listening… {transcript && <span className="font-medium">"{transcript}"</span>}
//           </div>
//         )}

//         <div className="flex gap-2">
//           <textarea
//             ref={inputRef}
//             rows={1}
//             value={input}
//             onChange={e => setInput(e.target.value)}
//             onKeyDown={handleKeyDown}
//             placeholder="Ask anything about CoICT Repository… (Enter to send)"
//             className="input flex-1 resize-none py-3 text-sm"
//             style={{ minHeight: '44px', maxHeight: '120px' }}
//           />
//           {voiceSupported && (
//             <button onClick={listening ? stopVoice : startVoice}
//               className="px-3 py-2 rounded-xl flex-shrink-0 transition-all"
//               style={{
//                 background: listening ? 'rgba(239,68,68,0.12)' : 'var(--bg-elevated)',
//                 border: `1px solid ${listening ? 'rgba(239,68,68,0.35)' : 'var(--border-color)'}`,
//                 color: listening ? '#ef4444' : 'var(--text-muted)',
//               }}>
//               {listening ? <MicOff size={16} className="animate-pulse" /> : <Mic size={16} />}
//             </button>
//           )}
//           <button onClick={() => sendMessage()}
//             disabled={!input.trim() || loading}
//             className="px-4 py-2 rounded-xl flex-shrink-0 transition-all disabled:opacity-40"
//             style={{ background: 'var(--gradient-accent)', color: 'white' }}>
//             {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
//           </button>
//         </div>
//         <p className="text-xs mt-2 text-center" style={{ color: 'var(--text-muted)' }}>
//           AI can make mistakes · For urgent issues: <a href="mailto:repository@coict.ac.tz" style={{ color: 'var(--accent)' }}>repository@coict.ac.tz</a>
//         </p>
//       </div>
//     </div>
//   )
// }

function AIChat() {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Hello! I'm your CoICT Assistant (offline mode). Ask me anything 🎓" }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [voiceMode, setVoiceMode] = useState(false)

  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  const { speaking, speak, stop: stopSpeech } = useTextToSpeech()
  const { listening, start: startVoice, stop: stopVoice, transcript, supported: voiceSupported } = useVoiceSearch({
    onResult: (text) => {
      setInput(text)
      setTimeout(() => sendMessage(text), 300)
    }
  })

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (transcript) setInput(transcript)
  }, [transcript])

  /* 🧠 LOCAL KNOWLEDGE ENGINE */
// ═══════════════════════════════════════════
// 🧠 SMART KNOWLEDGE ENGINE
// Intent-aware: detects HOW / WHAT / WHY /
// WHO / ERROR / GREET before matching topic
// ═══════════════════════════════════════════

// ── 1. INTENT DETECTOR ──────────────────────
// const detectIntent = (q) => {
//   const t = q.toLowerCase().trim()
//   if (/^(hi|hello|hey|habari|mambo|niaje|jambo|shikamoo|salaam|good (morning|afternoon|evening))/.test(t))
//     return 'greet'
//   if (/(how (do|can|to|should)|jinsi ya|namna ya|nawezaje|hatua|steps|guide me|show me how|walk me through|niambie jinsi|nionyeshe)/.test(t))
//     return 'how'
//   if (/(why (is|does|do|can|should|won't|doesn't)|reason|kwa nini|sababu|purpose of|benefit of|what is the point|when should i)/.test(t))
//     return 'why'
//   if (/(who (is|are|can|should)|who do i|contact|msimamizi|nani|whom)/.test(t))
//     return 'who'
//   if (/(error|not working|failed|can't|cannot|broken|haifanyi|tatizo|problem|issue|stuck|wrong|invalid|missing|won't|doesn't work|nimeshindwa)/.test(t))
//     return 'error'
//   if (/(what (is|are|does|do|happens|kind|types)|explain|describe|tell me about|nini|maana ya|meaning of|define)/.test(t))
//     return 'what'
//   if (/(when|how long|how many days|timeline|deadline|muda|siku ngapi)/.test(t))
//     return 'when'
//   if (/(can i|is it possible|do i need|do i have to|is there|je naweza|je kuna|allowed|permitted)/.test(t))
//     return 'canI'
//   return 'general'
// }

// // ── 2. TOPIC CLASSIFIER ─────────────────────
// // Returns a topic key (string) or null
// const classifyTopic = (q) => {
//   const t = q.toLowerCase()
//   const has = (...words) => words.some(w => t.includes(w))

//   if (has('hello','hi','hey','habari','mambo','niaje','jambo','shikamoo','good morning','good afternoon','good evening','salaam'))
//     return 'greet'
//   if (has('upload','submit','add document','weka file','pakia','pakia hati','adding a file'))
//     return 'upload'
//   if (has('download','pakua','get document','save document','get the file'))
//     return 'download'
//   if (has('search','find document','tafuta','look for','kutafuta','searching','browse'))
//     return 'search'
//   if (has('voice search','microphone','speak to search','sauti','mic'))
//     return 'voiceSearch'
//   if (has('filter','advanced search','narrow','filter results'))
//     return 'filter'
//   if (has('register','signup','sign up','create account','new account','kujisajili'))
//     return 'register'
//   if (has('login','sign in','log in','ingia','access account') && !has('failed','error','cannot',"can't"))
//     return 'login'
//   if (has('cannot login','login failed','login error','wrong password','cant login',"can't login",'haiwezi kuingia'))
//     return 'loginError'
//   if (has('forgot password','reset password','change password','password reset','lost password'))
//     return 'passwordReset'
//   if (has('upload failed','upload error','cannot upload',"can't upload",'upload not working','file not uploading'))
//     return 'uploadError'
//   if (has('download failed','download error','cannot download',"can't download",'download not working'))
//     return 'downloadError'
//   if (has('approval','review','pending','under review','waiting','document status','inangojea'))
//     return 'approval'
//   if (has('rejected','rejection','document rejected','resubmit','why rejected'))
//     return 'rejected'
//   if (has('bookmark','save for later','favourite','favorites','starred'))
//     return 'bookmark'
//   if (has('account','profile','my account','edit profile','update profile') && !has('create','register','signup'))
//     return 'profile'
//   if (has('delete account','deactivate','remove account','close account'))
//     return 'deleteAccount'
//   if (has('guest','without account','no login','bila account','visitor'))
//     return 'guest'
//   if (has('student role','student access','what can student','student features'))
//     return 'roleStudent'
//   if (has('lecturer role','lecturer access','what can lecturer','supervisor role','reviewer'))
//     return 'roleLecturer'
//   if (has('admin role','administrator','admin access','system admin'))
//     return 'roleAdmin'
//   if (has('change role','become lecturer','role request','upgrade account','role change'))
//     return 'changeRole'
//   if (has('repository','digital repository','what is the system','mfumo','the platform'))
//     return 'repository'
//   if (has('coict','college of ict') && !has('udsm'))
//     return 'coict'
//   if (has('udsm','university of dar es salaam'))
//     return 'udsm'
//   if (has('department','departments','faculties','units','schools'))
//     return 'departments'
//   if (has('computer science','cs&e','cse','software engineering'))
//     return 'deptCS'
//   if (has('information technology','it department','bsc it') && !has('repository','system'))
//     return 'deptIT'
//   if (has('electronics','telecommunications','ete','telecom'))
//     return 'deptETE'
//   if (has('electrical engineering','ee department'))
//     return 'deptEE'
//   if (has('mathematics','statistics','maths department'))
//     return 'deptMath'
//   if (has('artificial intelligence','ai department','data science','machine learning','ai&ds'))
//     return 'deptAI'
//   if (has('programs','courses offered','degrees','bsc','masters','phd','qualifications'))
//     return 'programs'
//   if (has('thesis','dissertation','final year project','fyp','research project'))
//     return 'thesis'
//   if (has('plagiarism','similarity','turnitin','duplicate','copy detection'))
//     return 'plagiarism'
//   if (has('citation','referencing','bibliography','apa','ieee','reference style'))
//     return 'citation'
//   if (has('file type','accepted format','file format','supported format'))
//     return 'fileTypes'
//   if (has('file size','maximum size','file too large','size limit','100mb'))
//     return 'fileSize'
//   if (has('metadata','abstract','keywords','fill in','document details','title field'))
//     return 'metadata'
//   if (has('text to speech','read aloud','tts','listen to','audio'))
//     return 'tts'
//   if (has('recommendation','suggest','similar document','ai recommendation','related'))
//     return 'recommendations'
//   if (has('trending','popular','most viewed','top document','hot'))
//     return 'trending'
//   if (has('analytics','reports','statistics','dashboard','takwimu'))
//     return 'analytics'
//   if (has('notification','alert','notify','updates','arifa'))
//     return 'notifications'
//   if (has('share','share link','send to','share research'))
//     return 'share'
//   if (has('security','safe','data safe','secure','privacy','faragha'))
//     return 'security'
//   if (has('copyright','ownership','intellectual property','ip rights'))
//     return 'copyright'
//   if (has('visibility','public document','private document','who can see'))
//     return 'visibility'
//   if (has('contact','support','help','reach','msaada','wasiwasi','email us'))
//     return 'contact'
//   if (has('feedback','suggestion','report issue','complain','malalamiko'))
//     return 'feedback'
//   if (has('browser','chrome','firefox','edge','supported browser'))
//     return 'browser'
//   if (has('mobile','phone','tablet','smartphone','responsive'))
//     return 'mobile'
//   if (has('error','not working','bug','broken','haifanyi','tatizo','slow','page not loading','500','404','server'))
//     return 'generalError'
//   if (has('session expired','logged out','kicked out','timeout','session'))
//     return 'session'
//   if (has('offline','no internet','without internet'))
//     return 'offline'
//   if (has('email verification','verify email','confirmation email','verification link'))
//     return 'emailVerify'
//   if (has('supervisor','research supervisor','supervisor approval'))
//     return 'supervisor'
//   if (has('word count','page limit','document length','thesis length','how long'))
//     return 'docLength'
//   if (has('msaada','nisaidie','nikusaidie','naweza','sijui'))
//     return 'swahiliHelp'
//   if (has('hati yangu','nyaraka zangu','kazi yangu','thesis yangu','tasnifu'))
//     return 'swahiliDoc'
//   return null
// }

// // ── 3. KNOWLEDGE BASE ───────────────────────
// // Structured per topic, keyed by intent.
// // Each entry: { what, how, why, who, when, canI, error, general }
// // If a key is missing, falls back to 'general'.

// const KB = {
//   greet: {
//     general: "Hello! 👋 Karibu sana! I am your CoICT Repository Assistant. I can help you with:\n• Uploading and downloading documents\n• Searching for research\n• Managing your account\n• Understanding roles and permissions\n\nWhat would you like to know today?"
//   },

//   repository: {
//     what: "The CoICT Digital Repository is an academic platform where students, lecturers, and researchers upload, manage, search, and access academic documents such as theses, dissertations, project reports, and research papers.",
//     why: "The repository exists to:\n• Preserve academic research digitally\n• Make research easily accessible to the CoICT community\n• Prevent duplication of research topics\n• Support peer review and knowledge sharing\n• Enable analytics on research output over time",
//     how: "To start using the repository:\n1. Go to the CoICT Repository website\n2. Create a free account (or login if you have one)\n3. Use the search bar to find documents, or click Upload to submit your own\n4. You can also browse as a guest without logging in",
//     general: "The CoICT Digital Repository is a system for storing, searching, and sharing academic research at the College of ICT, University of Dar es Salaam."
//   },

//   coict: {
//     what: "CoICT stands for College of Information and Communication Technology. It is part of the University of Dar es Salaam (UDSM), Tanzania, and focuses on ICT education, research, and innovation.",
//     where: "CoICT is located at the University of Dar es Salaam main campus in Dar es Salaam, Tanzania.",
//     general: "CoICT (College of Information and Communication Technology) is a college within UDSM, Dar es Salaam, Tanzania. It offers programs in CS, IT, ETE, EE, Mathematics, and AI & Data Science."
//   },

//   udsm: {
//     what: "UDSM (University of Dar es Salaam) is the oldest and largest public university in Tanzania. CoICT is one of its key colleges, specializing in ICT and engineering.",
//     general: "UDSM is Tanzania's largest public university. CoICT is one of its specialized colleges focusing on technology and ICT education."
//   },

//   upload: {
//     how: "Steps to upload a document:\n1. Login to your account\n2. Click 'Upload' in the navigation menu\n3. Fill in all required metadata:\n   • Title (full official title)\n   • Abstract (150–300 word summary)\n   • Authors (all contributors)\n   • Department, Year, Category\n   • Keywords (3–7 terms)\n   • Degree level (BSc / MSc / PhD)\n4. Click 'Choose File' and select your document\n5. Review all details\n6. Click 'Submit for Review'\n\nYour document will enter the review queue.",
//     what: "Uploading means submitting your academic document (thesis, project, paper) to the repository for review and publication. Once approved, it becomes accessible to other users.",
//     why: "You upload your document to:\n• Make your research accessible to the academic community\n• Fulfill departmental submission requirements\n• Contribute to CoICT's knowledge base\n• Allow future students to reference your work",
//     canI: "You can upload if you:\n✅ Have a registered and verified account\n✅ Are a Student or Lecturer\n✅ Have a supported file format (PDF, DOCX, PPT, XLS, TXT)\n✅ Have a file under 100MB\n\n❌ Guests cannot upload documents",
//     general: "To upload: login → click Upload → fill metadata → attach file → submit for review."
//   },

//   uploadError: {
//     error: "If your upload is failing, check these common causes:\n\nFile issues:\n• File exceeds 100MB limit — compress it first\n• File format not supported — use PDF, DOCX, PPT, XLS, or TXT\n\nForm issues:\n• Required fields are empty — fill in Title, Abstract, Department, Year\n• File not attached — make sure you selected a file\n\nTechnical issues:\n• Slow or unstable internet — try again on a stable connection\n• Browser issue — try Chrome or Firefox\n• Session expired — logout, login again, then retry\n\nIf none of these help:\n📧 repository@coict.ac.tz\n📞 +255 22 2410568",
//     general: "Upload problems are usually caused by file size (max 100MB), wrong format, missing required fields, or a weak internet connection. Try Chrome or Firefox for best results."
//   },

//   download: {
//     how: "Steps to download a document:\n1. Login to your account (required)\n2. Search for the document you need\n3. Open the document page\n4. Click the 'Download' button\n5. The file will save to your device\n\nNote: You must be logged in. Guests cannot download.",
//     canI: "You can download if:\n✅ You are logged in\n✅ The document is approved and publicly available\n\n❌ Guests cannot download\n❌ Documents under review are not downloadable yet",
//     general: "To download: login → find the document → open it → click Download."
//   },

//   downloadError: {
//     error: "If download is not working:\n• Ensure you are logged in (guests cannot download)\n• Check your internet connection\n• Try a different browser (Chrome recommended)\n• Disable any download-blocking browser extensions\n• Check if your browser is blocking pop-ups\n• Try right-clicking the button and choosing 'Save link as'\n\nIf still failing:\n📧 repository@coict.ac.tz",
//     general: "Download problems are usually caused by being logged out, a weak connection, or browser settings. Try Chrome with a stable connection."
//   },

//   search: {
//     how: "Steps to search for documents:\n1. Go to the search bar at the top of the page\n2. Type a keyword, title, author name, or topic\n3. Press Enter or click the search icon\n4. Browse the results list\n5. Use filters (department, year, category) to narrow results\n6. Click any result to open the document\n\nTip: Use specific academic terms for more precise results.",
//     what: "The search feature lets you find documents in the repository using keywords, titles, author names, departments, or topics.",
//     canI: "Yes, anyone can search — including guests without an account. However, downloading search results requires a login.",
//     general: "Use the search bar to find documents by keyword, title, author, or department. Combine with filters for best results."
//   },

//   voiceSearch: {
//     how: "Steps to use voice search:\n1. Click the microphone icon in the search bar\n2. Allow microphone access when your browser asks\n3. Speak your search query clearly and at normal speed\n4. Wait for the system to transcribe your speech\n5. The search runs automatically\n\nBest results in Chrome or Edge. Make sure your microphone is not muted.",
//     what: "Voice search lets you speak your query instead of typing. The system converts your voice to text and searches the repository automatically.",
//     canI: "Voice search works if:\n✅ Your browser supports it (Chrome or Edge recommended)\n✅ You allow microphone access when prompted\n✅ Your microphone is working and not muted",
//     general: "Click the microphone icon, speak clearly, and the system will search for you automatically."
//   },

//   filter: {
//     how: "To filter search results:\n1. Run a search first\n2. Look for the Filters panel (usually on the left or top)\n3. Select any combination of:\n   • Department (CS&E, IT, ETE, EE, Math, AI&DS)\n   • Year of submission\n   • Category (Thesis / Project / Paper / Report)\n   • Degree level (BSc / MSc / PhD)\n   • Author name\n4. Results update automatically as you apply filters",
//     what: "Filters let you narrow search results by department, year, category, degree level, or author, so you find exactly what you need faster.",
//     general: "Use the filter panel after searching to narrow results by department, year, category, or degree level."
//   },

//   register: {
//     how: "Steps to create an account:\n1. Go to the login page\n2. Click 'Create account' or 'Register'\n3. Enter your full name\n4. Enter your email address\n5. Create a strong password\n6. Select your role: Student or Lecturer\n7. Click 'Register'\n8. Check your email for a verification link\n9. Click the link to activate your account\n10. Login with your credentials",
//     why: "Creating an account lets you:\n• Upload your research documents\n• Download documents\n• Bookmark and save documents\n• Track your submission status\n• Get personalized AI recommendations",
//     canI: "Yes, registration is free and open to all CoICT students, lecturers, and staff. You need a valid email address to register.",
//     general: "Go to the login page → click Register → fill in your details → verify your email → login."
//   },

//   login: {
//     how: "Steps to login:\n1. Go to the login page\n2. Enter your registered email address\n3. Enter your password (case-sensitive)\n4. Click 'Login'\n\nIf you forgot your password, click 'Forgot password' below the form.",
//     canI: "You can login if you have a registered and verified account. If your account is not yet verified, check your email for the verification link.",
//     general: "Enter your email and password on the login page and click Login."
//   },

//   loginError: {
//     error: "If you cannot login, check these causes:\n\n• Wrong email — make sure you use the exact email you registered with\n• Wrong password — passwords are case-sensitive, check CapsLock\n• Account not verified — check your email inbox and spam folder for a verification link\n• Account deactivated — contact admin\n• Too many failed attempts — wait a few minutes before trying again\n\nTo reset your password:\n1. Click 'Forgot password'\n2. Enter your email\n3. Check your inbox for a reset link\n\nStill stuck? Contact:\n📧 repository@coict.ac.tz\n📞 +255 22 2410568",
//     general: "Login problems are usually caused by a wrong email, wrong password, or unverified account. Use 'Forgot password' to reset."
//   },

//   passwordReset: {
//     how: "Steps to reset your password:\n1. Click 'Forgot password' on the login page\n2. Enter the email address linked to your account\n3. Click 'Send reset link'\n4. Open your email inbox (check spam if not found)\n5. Click the reset link in the email\n6. Enter your new password\n7. Confirm the new password\n8. Click 'Save' — then login with the new password",
//     general: "Click 'Forgot password' on the login page, enter your email, and follow the link sent to your inbox."
//   },

//   approval: {
//     what: "After you upload a document, it enters a review workflow:\n• Pending → your document is awaiting review by a lecturer or admin\n• Approved → your document is published and visible to all users\n• Rejected → your document needs corrections; see the feedback provided",
//     how: "To check your document approval status:\n1. Login to your account\n2. Go to 'My Submissions'\n3. Find your document in the list\n4. Check the status column: Pending / Approved / Rejected",
//     when: "Review typically takes 1–3 working days. This depends on reviewer availability. You will be notified when the status changes.",
//     why: "The review process ensures that uploaded documents meet academic quality standards before they are made publicly accessible.",
//     general: "After uploading, your document is reviewed. Check 'My Submissions' for status: Pending, Approved, or Rejected."
//   },

//   rejected: {
//     what: "A rejected document means a reviewer found issues that must be fixed before it can be approved.",
//     how: "If your document was rejected:\n1. Login and go to 'My Submissions'\n2. Find the rejected document\n3. Read the reviewer's feedback carefully\n4. Make all required corrections:\n   • Fix formatting issues\n   • Complete missing sections\n   • Improve the abstract or metadata\n   • Correct citation/referencing errors\n5. Re-upload the corrected document\n6. Submit again for review",
//     why: "Common rejection reasons:\n• Missing or incomplete metadata (title, abstract, keywords)\n• Wrong or unsupported file format\n• High plagiarism or similarity score\n• Incomplete document (missing chapters, references)\n• Document not matching the submitted category",
//     general: "Read the rejection feedback in 'My Submissions', fix the issues, and resubmit the corrected document."
//   },

//   emailVerify: {
//     how: "If you did not receive a verification email:\n1. Check your spam / junk folder first\n2. Wait up to 5 minutes and check again\n3. Click 'Resend verification email' on the login page if available\n4. Make sure you entered the correct email during registration\n5. If still not received, contact:\n📧 repository@coict.ac.tz",
//     error: "Verification email not arriving:\n• Check spam/junk folder\n• Ensure the email you registered with is correct\n• Try resending the verification email\n• Contact support if it still doesn't arrive:\n📧 repository@coict.ac.tz",
//     general: "Check your spam folder first, then try 'Resend verification email'. Contact support if the problem continues."
//   },

//   guest: {
//     what: "A guest is a visitor who uses the repository without logging in.",
//     canI: "As a guest you can:\n✅ Browse and search public documents\n✅ View document abstracts and metadata\n\n❌ Cannot download documents\n❌ Cannot upload documents\n❌ Cannot bookmark documents\n\nCreate a free account for full access.",
//     general: "Guests can browse and search but cannot download or upload. Register for a free account to unlock all features."
//   },

//   roleStudent: {
//     what: "As a Student, your account has these permissions:\n✅ Upload documents for review\n✅ Search and browse all approved documents\n✅ Download approved documents\n✅ Bookmark favorite documents\n✅ View your own submission status\n✅ Get AI-powered recommendations",
//     general: "Students can upload, search, download, and bookmark. You can also track the approval status of your submissions."
//   },

//   roleLecturer: {
//     what: "As a Lecturer, your account has these permissions:\n✅ Review and approve or reject student submissions\n✅ Add feedback to rejected documents\n✅ Access analytics and usage reports\n✅ Search and download all documents\n✅ View submissions filtered by department",
//     general: "Lecturers review and approve submissions, access analytics, and can search and download all documents."
//   },

//   roleAdmin: {
//     what: "As an Admin, you have full system control:\n✅ Manage all users (add, edit, deactivate)\n✅ Manage all documents\n✅ Control approval workflows\n✅ View system-wide analytics and reports\n✅ Configure system settings\n✅ Generate and export reports",
//     general: "Admins control the entire system including users, documents, settings, and analytics."
//   },

//   changeRole: {
//     how: "To change your role (e.g. Student to Lecturer):\n1. Prepare proof of your role (staff ID, appointment letter)\n2. Contact the system administrator:\n   📧 repository@coict.ac.tz\n   📞 +255 22 2410568\n3. State your account email and the role you need\n4. Attach proof of role if requested\n5. Wait for confirmation from admin",
//     general: "Role changes must be done by an administrator. Email repository@coict.ac.tz with your account email and proof of role."
//   },

//   departments: {
//     what: "CoICT has these departments:\n• Computer Science & Engineering (CS&E)\n• Information Technology (IT)\n• Electronics & Telecommunications Engineering (ETE)\n• Electrical Engineering (EE)\n• Mathematics & Statistics\n• Artificial Intelligence & Data Science (AI&DS)",
//     general: "CoICT departments: CS&E, IT, ETE, EE, Mathematics & Statistics, and AI & Data Science."
//   },

//   deptCS: { general: "Computer Science & Engineering (CS&E) covers programming, algorithms, software development, databases, and computer systems. Offers BSc, MSc, and PhD programs." },
//   deptIT: { general: "Information Technology (IT) focuses on systems administration, networking, IT management, and enterprise solutions. Offers BSc IT and postgraduate programs." },
//   deptETE: { general: "Electronics & Telecommunications Engineering (ETE) covers signals, communication systems, embedded systems, and telecommunications networks." },
//   deptEE: { general: "Electrical Engineering (EE) covers power systems, control engineering, circuit design, and renewable energy technologies." },
//   deptMath: { general: "Mathematics & Statistics supports quantitative research, data analysis, and mathematical foundations across all CoICT programs." },
//   deptAI: { general: "Artificial Intelligence & Data Science (AI&DS) focuses on machine learning, deep learning, big data, and intelligent systems. It is one of CoICT's newest and fastest-growing departments." },

//   programs: {
//     what: "CoICT offers:\n• Undergraduate: BSc CS&E, BSc IT, BSc ETE, BSc EE, BSc Math & Stats\n• Postgraduate: MSc in all departments\n• PhD research programs\n• Short courses and professional certifications",
//     general: "CoICT programs include BSc degrees (3–4 years), MSc degrees (1–2 years), and PhD research programs."
//   },

//   thesis: {
//     what: "A thesis or dissertation is your final academic research document submitted to complete your degree program. The repository accepts both undergraduate and postgraduate theses.",
//     how: "To submit your thesis to the repository:\n1. Get your supervisor's approval and signature\n2. Get department clearance if required\n3. Convert your final document to PDF\n4. Login to the repository\n5. Click Upload and select 'Thesis' as the category\n6. Fill in all metadata carefully\n7. Attach your PDF and submit\n\nEnsure it includes: title page, abstract, all chapters, bibliography, and appendices.",
//     canI: "You can upload your thesis once:\n✅ You have a verified account\n✅ Your supervisor has approved the final version\n✅ Your document is in PDF format\n✅ All required metadata is ready",
//     general: "Upload your supervisor-approved thesis as a PDF via the Upload section, selecting 'Thesis' as the category."
//   },

//   plagiarism: {
//     what: "Plagiarism detection checks your document for similarity with other works already in the system and other databases. Documents with high similarity scores may be rejected.",
//     how: "To avoid plagiarism issues:\n1. Write your research in your own words\n2. Properly cite all sources using IEEE or APA style\n3. Use quotation marks for any directly copied text\n4. Run your document through a plagiarism checker before uploading (e.g. Turnitin if available through your department)\n5. Ensure your bibliography is complete",
//     why: "Plagiarism detection protects academic integrity and ensures all research in the repository is original and properly attributed.",
//     general: "Ensure your work is original and properly cited. High similarity scores will cause rejection. Ask your department for access to Turnitin."
//   },

//   citation: {
//     what: "Citation or referencing means giving credit to sources you used in your research. Each department at CoICT has a preferred style.",
//     how: "How to reference in CoICT documents:\n• CS&E and IT: use IEEE style (numbered in-text, e.g. [1])\n• Social/general: use APA style (author–date, e.g. Smith, 2020)\n• Always include a full reference list at the end\n• Use a reference manager like Zotero or Mendeley to organize sources\n\nAsk your supervisor which style your department requires.",
//     general: "CS&E and IT use IEEE style; general research uses APA. Always include a full reference list. Confirm with your supervisor."
//   },

//   supervisor: {
//     who: "Your research supervisor is a lecturer assigned to guide your thesis or dissertation. They must approve your final document before you upload it to the repository.",
//     how: "Steps before uploading your thesis:\n1. Complete all corrections recommended by your supervisor\n2. Get your supervisor's signature on the declaration/approval page\n3. Obtain any required department clearance\n4. Convert to PDF\n5. Upload to the repository",
//     general: "Your supervisor must approve and sign your thesis before you upload it. Get department clearance too if required."
//   },

//   docLength: {
//     when: "Recommended document lengths:\n• BSc Final Project: 40–80 pages\n• MSc Dissertation: 80–150 pages\n• PhD Thesis: 150–300+ pages\n\nAlways follow your department's specific guidelines, as they may differ.",
//     general: "BSc projects: 40–80 pages. MSc dissertations: 80–150 pages. PhD theses: 150+ pages. Confirm with your department."
//   },

//   fileTypes: {
//     what: "Accepted file formats:\n• PDF (.pdf) — strongly recommended\n• Word (.doc, .docx)\n• PowerPoint (.ppt, .pptx)\n• Excel (.xls, .xlsx)\n• Plain text (.txt)\n\nMaximum file size: 100MB",
//     canI: "You can upload PDF, DOCX, DOC, PPT, PPTX, XLS, XLSX, and TXT files. Files larger than 100MB or in other formats will be rejected.",
//     general: "Accepted: PDF, DOCX, PPT, XLS, TXT. Maximum size: 100MB. PDF is strongly recommended."
//   },

//   fileSize: {
//     what: "The maximum allowed file size is 100MB per document.",
//     how: "If your file exceeds 100MB:\n1. Compress the PDF using iLovePDF (ilovepdf.com) or Adobe Acrobat\n2. Reduce image resolution inside the document\n3. Remove unnecessary high-resolution images or appendices\n4. Split into multiple smaller files if permitted\n5. Save as PDF/A for better compression",
//     general: "Maximum file size is 100MB. Compress large PDFs using iLovePDF or reduce image quality before uploading."
//   },

//   metadata: {
//     what: "Metadata is the information you fill in when uploading a document — it helps others find your work through search.",
//     how: "Required metadata when uploading:\n• Title — full official title of your work\n• Abstract — 150–300 word summary\n• Authors — all contributors\n• Department — your CoICT department\n• Year — year of submission or publication\n• Keywords — 3–7 relevant search terms\n• Category — Thesis / Project / Paper / Report\n• Degree level — BSc / MSc / PhD / Certificate",
//     why: "Good metadata makes your document discoverable through search. Poor or missing metadata can lead to rejection.",
//     general: "Metadata is the information (title, abstract, authors, keywords, etc.) that makes your document searchable. Fill it in carefully."
//   },

//   bookmark: {
//     how: "To bookmark a document:\n1. Open the document page\n2. Click the bookmark or star icon (usually top right of the document card)\n3. It saves to 'My Bookmarks' in your profile\n\nTo view bookmarks: go to your profile menu → My Bookmarks",
//     what: "Bookmarking saves a document to your personal list so you can quickly find it later without searching again.",
//     general: "Click the bookmark icon on any document to save it. Access your bookmarks from your profile menu."
//   },

//   tts: {
//     how: "To use the text-to-speech (read aloud) feature:\n1. Open a document in the repository\n2. Click the speaker or 'Read Aloud' icon\n3. The system will read the document abstract aloud\n4. Click again or click Stop to pause\n\nThis feature reads the abstract only, not the full document.",
//     what: "Text-to-speech reads document abstracts aloud using your device's audio output. It helps users with visual impairments or those who prefer audio.",
//     general: "Click the speaker icon on a document to hear its abstract read aloud."
//   },

//   recommendations: {
//     what: "The AI recommendation system suggests documents you might find useful, based on your recent searches, viewed documents, and your department.",
//     how: "Recommendations appear automatically on:\n• Your dashboard (after login)\n• Below document pages you open\n• In the 'Recommended for you' section\n\nThe more you use the system, the better the recommendations become.",
//     general: "The system automatically recommends related documents on your dashboard and document pages based on your activity."
//   },

//   trending: {
//     what: "Trending documents are those with the highest number of views and downloads in recent days or weeks.",
//     how: "To find trending documents:\n1. Look for the 'Trending' or 'Popular' section on the homepage\n2. Or sort search results by 'Most viewed' or 'Most downloaded'",
//     general: "Trending documents appear on the homepage and can be found by sorting search results by 'Most viewed'."
//   },

//   analytics: {
//     what: "Analytics shows usage statistics for the repository, including document views, downloads, uploads by department, and user activity.",
//     who: "Analytics is available to:\n• Lecturers — their department's stats\n• Admins — system-wide stats\n• Students — basic stats for their own uploaded documents",
//     how: "To access analytics:\n1. Login with a Lecturer or Admin account\n2. Go to the Analytics or Dashboard section\n3. View charts and reports by department, year, or document category",
//     general: "Analytics (for Lecturers and Admins) shows views, downloads, uploads by department, and user activity."
//   },

//   contact: {
//     who: "For support, contact:\n📧 Email: repository@coict.ac.tz\n📞 Phone: +255 22 2410568\n🕐 Office hours: Monday–Friday, 8:00 AM – 5:00 PM\n\nFor urgent technical issues, email is fastest.",
//     how: "To contact support:\n1. Send an email to repository@coict.ac.tz\n2. Include your full name and account email\n3. Describe your issue clearly\n4. Attach a screenshot if possible\n5. State your browser and device\n\nOr call +255 22 2410568 during office hours.",
//     general: "Contact support at repository@coict.ac.tz or +255 22 2410568, Monday–Friday 8 AM–5 PM."
//   },

//   security: {
//     what: "The repository uses these security measures:\n• Encrypted HTTPS connections\n• Hashed passwords (your password is never stored in plain text)\n• Role-based access control\n• Session management\n• Secure file storage\n\nYour personal data is not shared with third parties.",
//     general: "The system uses HTTPS encryption, password hashing, and role-based access. Your data and documents are securely stored."
//   },

//   copyright: {
//     what: "You retain intellectual property rights to your uploaded work. By submitting to the repository, you grant CoICT a non-exclusive license to store and make your work accessible for academic purposes. Your work is not sold or used commercially.",
//     general: "You keep ownership of your work. CoICT only has a license to store and share it academically. Contact your department for specific IP queries."
//   },

//   visibility: {
//     what: "Document visibility levels:\n• Public — visible to all logged-in users\n• Restricted — visible only to CoICT users\n• Private — visible only to you and admins\n\nApproved documents are typically public. Guests can see metadata but may not download.",
//     how: "To change document visibility, contact the administrator:\n📧 repository@coict.ac.tz\n\nState your document title and the visibility level you need.",
//     general: "Approved documents are visible to all logged-in users. Guests can see metadata but not download. Contact admin to change visibility."
//   },

//   browser: {
//     what: "Recommended browsers:\n✅ Google Chrome (best experience)\n✅ Mozilla Firefox\n✅ Microsoft Edge\n\n⚠️ Internet Explorer is not supported and may cause issues.",
//     how: "If the site is not working properly:\n1. Update your browser to the latest version\n2. Clear cache and cookies (Ctrl+Shift+Delete)\n3. Try Chrome if you are using another browser\n4. Disable browser extensions that may block features",
//     general: "Use Chrome, Firefox, or Edge for best results. Internet Explorer is not supported. Keep your browser updated."
//   },

//   mobile: {
//     what: "The CoICT Repository is accessible on mobile devices (phones and tablets) via a mobile browser.",
//     how: "For best mobile experience:\n1. Use Chrome or Safari on your phone\n2. Allow microphone access for voice search\n3. Use a stable internet connection when uploading\n4. If text is too small, pinch to zoom",
//     canI: "Yes, you can use the repository on a smartphone or tablet. All main features are accessible on mobile.",
//     general: "The repository works on mobile via Chrome or Safari. Voice search requires microphone permission."
//   },

//   generalError: {
//     error: "If you are experiencing an error:\n1. Refresh the page (Ctrl+R or Cmd+R)\n2. Clear your browser cache (Ctrl+Shift+Delete)\n3. Try a different browser (Chrome recommended)\n4. Check your internet connection\n5. Wait a few minutes — the server may be temporarily busy\n6. Logout and login again\n\nIf the error persists, take a screenshot and contact:\n📧 repository@coict.ac.tz\n📞 +255 22 2410568",
//     general: "Try refreshing the page, clearing your browser cache, or switching to Chrome. Contact support if the problem continues."
//   },

//   session: {
//     what: "Sessions expire after a period of inactivity for security reasons.",
//     how: "If your session expired:\n1. Return to the login page\n2. Login again with your credentials\n3. Your bookmarks and profile are safe — only your active session ended\n\nTip: Avoid leaving the system idle for long periods when uploading.",
//     why: "Sessions expire automatically to protect your account if you forget to log out on a shared device.",
//     general: "Session expiry means you need to login again. Your data is safe — just re-login to continue."
//   },

//   offline: {
//     canI: "The CoICT Repository requires an internet connection for most features. Without internet you cannot:\n❌ Search or browse documents\n❌ Upload or download\n❌ Login or manage your account\n\nThe AI assistant may work in limited offline mode, but full functionality requires an active connection.",
//     general: "Internet is required for search, upload, download, and login. Ensure a stable connection, especially when uploading large files."
//   },

//   notifications: {
//     what: "Notifications alert you to important events:\n• Your document was approved or rejected\n• New documents matching your interests\n• System announcements\n\nCheck your notification bell icon or email inbox for updates.",
//     how: "To manage notifications:\n1. Login and go to your profile settings\n2. Find 'Notifications' or 'Alerts'\n3. Enable or disable specific notification types",
//     general: "Notifications appear in your notification bell and may also be sent to your email. Manage them in your profile settings."
//   },

//   share: {
//     how: "To share a document:\n1. Open the document page\n2. Copy the URL from your browser address bar\n3. Share the URL via email, WhatsApp, or any messaging app\n4. Or click the 'Share' button on the document page if available\n\nNote: Only approved public documents can be opened by others using the link.",
//     canI: "You can share approved public documents by sharing their URL. Restricted or pending documents cannot be accessed by external users.",
//     general: "Copy the document URL from your browser and share it. Only approved public documents are accessible via shared links."
//   },

//   feedback: {
//     how: "To send feedback or report an issue:\n1. Email: repository@coict.ac.tz\n2. Include:\n   • Your name and email\n   • A clear description of the issue or suggestion\n   • Screenshots if reporting a bug\n   • Your browser and device type\n3. Our team will review and respond",
//     general: "Send feedback to repository@coict.ac.tz. Include a clear description and screenshots if reporting a bug."
//   },

//   profile: {
//     how: "To update your profile:\n1. Login to your account\n2. Click your name or avatar in the top-right corner\n3. Select 'Profile' or 'Account Settings'\n4. Edit your details (name, department, etc.)\n5. Click 'Save Changes'\n\nNote: Changing your email requires re-verification.",
//     general: "Go to your profile menu (top-right corner) → Account Settings → edit your details → save."
//   },

//   deleteAccount: {
//     how: "To delete or deactivate your account:\n1. Contact the system administrator\n2. Email: repository@coict.ac.tz\n3. State your account email and request account deletion\n\n⚠️ Warning: Account deletion permanently removes all your submissions and saved data. This cannot be undone.",
//     general: "Account deletion is permanent and removes all your data. Email repository@coict.ac.tz to request it."
//   },

//   swahiliHelp: {
//     general: "Niko hapa kukusaidia! 😊 Unaweza kuniuliza kuhusu:\n• Jinsi ya kupakia hati (upload)\n• Jinsi ya kutafuta nyaraka\n• Akaunti na uandikishaji\n• Hali ya hati uliyopakia\n• Makosa na matatizo ya mfumo\n\nNiambie unahitaji nini!"
//   },

//   swahiliDoc: {
//     how: "Kuangalia hali ya hati yako:\n1. Ingia kwenye akaunti yako\n2. Nenda 'My Submissions'\n3. Angalia hali:\n   • Pending — bado inapitiwa (siku 1–3)\n   • Approved — imekubaliwa, inaonekana kwa wote\n   • Rejected — soma maoni ya mkaguzi, rekebisha, na upaki tena",
//     general: "Nenda 'My Submissions' kuona hali ya hati yako: Pending (inangoja), Approved (imekubaliwa), au Rejected (imekataliwa na inahitaji marekebisho)."
//   }
// }

// ── 4. SMART ANSWER FUNCTION ─────────────────
// This is the full replacement for getLocalAnswer

// const getLocalAnswer = (query) => {
//   const intent = detectIntent(query)
//   const topic  = classifyTopic(query)

//   if (!topic) {
//     if (intent === 'greet') return KB.greet.general
//     return "I'm not sure I understood that. Could you rephrase? For example:\n• 'How do I upload a document?'\n• 'What is the CoICT repository?'\n• 'Why was my document rejected?'\n\nOr contact support: 📧 repository@coict.ac.tz"
//   }

//   const entry = KB[topic]
//   if (!entry) {
//     return "I don't have specific information on that yet. Please contact:\n📧 repository@coict.ac.tz\n📞 +255 22 2410568"
//   }

//   // Intent → key priority order
//   const intentMap = {
//     how:     ['how', 'general'],
//     what:    ['what', 'general'],
//     why:     ['why', 'general'],
//     who:     ['who', 'general'],
//     when:    ['when', 'general'],
//     canI:    ['canI', 'what', 'general'],
//     error:   ['error', 'how', 'general'],
//     greet:   ['general'],
//     general: ['general', 'what', 'how']
//   }

//   const keys = intentMap[intent] || ['general']
//   for (const k of keys) {
//     if (entry[k]) return entry[k]
//   }

//   return entry.general || "I don't have enough information on that. Please contact:\n📧 repository@coict.ac.tz\n📞 +255 22 2410568"
// }

// ╔══════════════════════════════════════════════════════════════════════╗
// ║          CoICT SMART AI ENGINE  v2.0                                ║
// ║  Self-learning · Intent-aware · Fuzzy matching · localStorage       ║
// ║  Drop-in replacement for getLocalAnswer() in your React component   ║
// ╚══════════════════════════════════════════════════════════════════════╝
//
// HOW TO USE:
//   import { getLocalAnswer, voiceToIntent, recordFeedback, addKnowledge } from './coict-ai-engine'
//
// HOW TO ADD MORE KNOWLEDGE:
//   addKnowledge('myTopic', {
//     what: 'Definition...',
//     how:  'Step 1...\nStep 2...',
//     why:  'Because...',
//     general: 'Short summary...'
//   }, ['keyword1', 'keyword2'])
//
// ══════════════════════════════════════════════════════════════════════════


// ─────────────────────────────────────────────────────────────────────────
// MODULE 1 — SYNONYM / NORMALIZER DICTIONARY
// Add synonyms here freely. Left = what users type, Right = canonical form.
// ─────────────────────────────────────────────────────────────────────────
const SYNONYMS = {
  // platform names
  'repo': 'repository',
  'digital library': 'repository',
  'academic archive': 'repository',
  'the system': 'repository',
  'mfumo': 'repository',
  'platform': 'repository',

  // institution
  'coict': 'college of ict',
  'udsm ict': 'college of ict',
  'ict college': 'college of ict',
  'udsm': 'university of dar es salaam',
  'the university': 'university of dar es salaam',
  'chuo kikuu': 'university of dar es salaam',

  // actions
  'weka file': 'upload',
  'pakia': 'upload',
  'pakia hati': 'upload',
  'adding a file': 'upload',
  'submit document': 'upload',
  'pakua': 'download',
  'get document': 'download',
  'save document': 'download',
  'tafuta': 'search',
  'kutafuta': 'search',
  'look for': 'search',
  'find document': 'search',
  'ingia': 'login',
  'sign in': 'login',
  'log in': 'login',
  'kujisajili': 'register',
  'sign up': 'register',

  // document types
  'fyp': 'thesis',
  'final year project': 'thesis',
  'dissertation': 'thesis',
  'research project': 'thesis',
  'tasnifu': 'thesis',
  'kazi ya utafiti': 'thesis',

  // question words
  'how do i': 'how',
  'how can i': 'how',
  'how should i': 'how',
  'what is': 'what',
  'what are': 'what',
  'what does': 'what',
  'tell me about': 'what',
  'explain': 'what',
  'why is': 'why',
  'why does': 'why',
  'reason for': 'why',
  'kwa nini': 'why',
  'sababu': 'why',
  'who is': 'who',
  'who can': 'who',
  'nani': 'who',

  // error synonyms
  'not working': 'error',
  'haifanyi kazi': 'error',
  'broken': 'error',
  'issue': 'problem',
  'tatizo': 'problem',
  'stuck': 'problem',
  'nimeshindwa': 'cannot',
  'haiwezi': 'cannot',
  "can't": 'cannot',
}

/**
 * Normalize a query: lowercase, trim, expand synonyms, unify phrasing.
 * Call this before any matching.
 */
 function normalizeQuery(raw) {
  let q = raw.toLowerCase().trim()
  // Replace synonym phrases (longest first to avoid partial replacements)
  const sorted = Object.keys(SYNONYMS).sort((a, b) => b.length - a.length)
  for (const syn of sorted) {
    q = q.split(syn).join(SYNONYMS[syn])
  }
  // Collapse multiple spaces
  q = q.replace(/\s+/g, ' ').trim()
  return q
}


// ─────────────────────────────────────────────────────────────────────────
// MODULE 2 — LEVENSHTEIN FUZZY MATCHING
// Allows typo-tolerant keyword matching.
// ─────────────────────────────────────────────────────────────────────────
function levenshtein(a, b) {
  const m = a.length, n = b.length
  const dp = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  )
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = a[i-1] === b[j-1]
        ? dp[i-1][j-1]
        : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])
  return dp[m][n]
}

/**
 * Returns true if query contains a word close enough to keyword.
 * threshold = max allowed edit distance (auto-scales with word length).
 */
function fuzzyIncludes(query, keyword, threshold) {
  const words = query.split(/\s+/)
  const kwords = keyword.split(/\s+/)
  // For multi-word keywords, check if all kwords are approximately in query
  return kwords.every(kw => {
    const maxDist = threshold !== undefined ? threshold : Math.floor(kw.length / 4)
    return words.some(w => levenshtein(w, kw) <= maxDist)
  })
}


// ─────────────────────────────────────────────────────────────────────────
// MODULE 3 — MINI EMBEDDING SIMILARITY
// Term-frequency vector similarity (cosine-like) — no external API needed.
// Gives semantic closeness between user query and knowledge base topics.
// ─────────────────────────────────────────────────────────────────────────

/** Build a term-frequency map from a string */
function tfVector(text) {
  const vec = {}
  text.toLowerCase().split(/\W+/).filter(Boolean).forEach(w => {
    vec[w] = (vec[w] || 0) + 1
  })
  return vec
}

/** Cosine similarity between two TF vectors */
function cosineSim(vecA, vecB) {
  const keys = new Set([...Object.keys(vecA), ...Object.keys(vecB)])
  let dot = 0, magA = 0, magB = 0
  for (const k of keys) {
    const a = vecA[k] || 0, b = vecB[k] || 0
    dot  += a * b
    magA += a * a
    magB += b * b
  }
  return (magA && magB) ? dot / (Math.sqrt(magA) * Math.sqrt(magB)) : 0
}

/**
 * Score a query against a block of topic text.
 * Returns 0.0 – 1.0.
 */
function semanticScore(query, topicText) {
  return cosineSim(tfVector(query), tfVector(topicText))
}


// ─────────────────────────────────────────────────────────────────────────
// MODULE 4 — INTENT DETECTOR
// Supports English + Swahili. Returns intent string.
// ─────────────────────────────────────────────────────────────────────────
 function detectIntent(raw) {
  const q = normalizeQuery(raw)

  const patterns = [
    { intent: 'greet',
      re: /^(hi|hello|hey|habari|mambo|niaje|jambo|shikamoo|salaam|good (morning|afternoon|evening))\b/ },
    { intent: 'error',
      re: /(error|not working|failed|cannot|broken|problem|stuck|wrong|invalid|missing|won'?t|doesn'?t work|nimeshindwa|haifanyi|haiwezi|tatizo)/ },
    { intent: 'how',
      re: /(^how\b|jinsi ya|namna ya|nawezaje|hatua|steps|guide me|show me how|walk me through|niambie jinsi|nionyeshe|procedure|process)/ },
    { intent: 'why',
      re: /(^why\b|reason|why|purpose of|benefit of|what is the point|when should i|kwa nini|sababu)/ },
    { intent: 'who',
      re: /(^who\b|who do i|contact|msimamizi|nani|whom)/ },
    { intent: 'when',
      re: /(^when\b|how long|how many days|timeline|deadline|muda|siku ngapi|lini)/ },
    { intent: 'canI',
      re: /(can i|is it possible|do i need|do i have to|is there|je naweza|je kuna|allowed|permitted|am i able)/ },
    { intent: 'what',
      re: /(^what\b|explain|describe|definition|nini|maana ya|meaning of|define|tell me about)/ },
  ]

  for (const { intent, re } of patterns) {
    if (re.test(q)) return intent
  }
  return 'general'
}


// ─────────────────────────────────────────────────────────────────────────
// MODULE 5 — TOPIC REGISTRY
// This is the main extensible registry. Each entry has:
//   id        — unique key
//   keywords  — exact/fuzzy match list (add more freely!)
//   corpus    — combined text used for semantic scoring
//   kb        — answers keyed by intent
//
// HOW TO ADD A NEW TOPIC:
//   Use addKnowledge(id, kb, keywords) at the bottom of this file or
//   call it at runtime from anywhere in your app.
// ─────────────────────────────────────────────────────────────────────────

const TOPIC_REGISTRY = []

/**
 * Register a new topic into the engine.
 * @param {string}   id       - unique topic key
 * @param {object}   kb       - { what, how, why, who, when, canI, error, general }
 * @param {string[]} keywords - list of trigger words/phrases
 */
 function addKnowledge(id, kb, keywords = []) {
  // Remove existing entry with same id (allows runtime updates)
  const idx = TOPIC_REGISTRY.findIndex(t => t.id === id)
  if (idx !== -1) TOPIC_REGISTRY.splice(idx, 1)

  const corpus = [
    id,
    ...keywords,
    ...Object.values(kb).filter(Boolean)
  ].join(' ')

  TOPIC_REGISTRY.push({ id, keywords, kb, corpus })
}


// ─────────────────────────────────────────────────────────────────────────
// MODULE 6 — BUILT-IN KNOWLEDGE BASE
// Call addKnowledge() for every topic. Easy to extend!
// ─────────────────────────────────────────────────────────────────────────

addKnowledge('greet', {
  general: `Hello! 👋 Karibu sana! I am your CoICT Repository Assistant.
I can help you with:
• Uploading and downloading documents
• Searching for research papers
• Managing your account
• Understanding roles and permissions
• Thesis and research guidelines

What would you like to know today?`
}, ['hello', 'hi', 'hey', 'habari', 'mambo', 'niaje', 'jambo', 'shikamoo', 'salaam', 'good morning', 'good afternoon', 'good evening'])

// ── REPOSITORY ──────────────────────────────────────────────────────────
addKnowledge('repository', {
  what: `The CoICT Digital Repository is an academic platform where students, lecturers, and researchers upload, manage, search, and access academic documents such as theses, dissertations, project reports, and research papers.`,
  why: `The repository exists to:
• Preserve academic research digitally
• Make research easily accessible to the CoICT community
• Prevent duplication of research topics
• Support peer review and knowledge sharing
• Enable analytics on research output over time`,
  how: `To start using the repository:
1. Go to the CoICT Repository website
2. Create a free account (or login if you have one)
3. Use the search bar to find documents
   — or click Upload to submit your own work
4. You can also browse as a guest without logging in`,
  general: `The CoICT Digital Repository is a system for storing, searching, and sharing academic research at the College of ICT, University of Dar es Salaam.`
}, ['repository', 'digital library', 'academic archive', 'mfumo', 'platform', 'system', 'digital repository', 'what is the system'])

// ── CoICT ──────────────────────────────────────────────────────────────
addKnowledge('coict', {
  what: `CoICT stands for College of Information and Communication Technology. It is part of the University of Dar es Salaam (UDSM), Tanzania, and focuses on ICT education, research, and innovation.`,
  where: `CoICT is located at the University of Dar es Salaam main campus in Dar es Salaam, Tanzania.`,
  general: `CoICT (College of Information and Communication Technology) is a college within UDSM, Dar es Salaam, Tanzania. It offers programs in CS, IT, ETE, EE, Mathematics, and AI & Data Science.`
}, ['coict', 'college of ict', 'ict college', 'about coict', 'what is coict'])

// ── UDSM ───────────────────────────────────────────────────────────────
addKnowledge('udsm', {
  what: `UDSM (University of Dar es Salaam) is the oldest and largest public university in Tanzania. CoICT is one of its key colleges, specializing in ICT and engineering.`,
  general: `UDSM is Tanzania's largest public university. CoICT is one of its specialized colleges focusing on technology and ICT education.`
}, ['udsm', 'university of dar es salaam', 'chuo kikuu', 'about udsm'])

// ── UPLOAD ─────────────────────────────────────────────────────────────
addKnowledge('upload', {
  how: `Steps to upload a document:
1. Login to your account
2. Click "Upload" in the navigation menu
3. Fill in all required metadata:
   • Title — full official title of your document
   • Abstract — 150–300 word summary
   • Authors — all contributors
   • Department, Year, Category
   • Keywords — 3–7 relevant terms
   • Degree level (BSc / MSc / PhD)
4. Click "Choose File" and select your document
5. Review all details carefully
6. Click "Submit for Review"

Your document will enter the review queue (1–3 working days).`,
  what: `Uploading means submitting your academic document (thesis, project, paper) to the repository for review and publication. Once approved, it becomes accessible to other users.`,
  why: `You upload your document to:
• Make your research accessible to the academic community
• Fulfill departmental submission requirements
• Contribute to CoICT's knowledge base
• Allow future students to reference your work`,
  canI: `You can upload if you:
✅ Have a registered and verified account
✅ Are a Student or Lecturer
✅ Have a supported file format (PDF, DOCX, PPT, XLS, TXT)
✅ Have a file under 100MB

❌ Guests cannot upload documents`,
  general: `To upload: login → click Upload → fill metadata → attach file → submit for review.`
}, ['upload', 'submit document', 'add document', 'weka file', 'pakia', 'pakia hati', 'adding a file', 'kupakia'])

// ── UPLOAD ERROR ───────────────────────────────────────────────────────
addKnowledge('uploadError', {
  error: `If your upload is failing, check these common causes:

File issues:
• File exceeds 100MB limit — compress it first
• File format not supported — use PDF, DOCX, PPT, XLS, or TXT

Form issues:
• Required fields are empty — fill in Title, Abstract, Department, Year
• File not attached — make sure you selected a file before submitting

Technical issues:
• Slow or unstable internet — try again on a stable connection
• Browser issue — switch to Chrome or Firefox
• Session expired — logout, login again, then retry

If none of these help:
📧 repository@coict.ac.tz
📞 +255 22 2410568`,
  general: `Upload problems are usually caused by file size (max 100MB), wrong format, missing required fields, or a weak internet connection.`
}, ['upload failed', 'upload error', 'cannot upload', "can't upload", 'upload not working', 'file not uploading', 'upload problem'])

// ── DOWNLOAD ───────────────────────────────────────────────────────────
addKnowledge('download', {
  how: `Steps to download a document:
1. Login to your account (required — guests cannot download)
2. Search for the document you need
3. Open the document detail page
4. Click the "Download" button
5. The file will save to your device's downloads folder`,
  canI: `You can download if:
✅ You are logged in
✅ The document is approved and publicly available

❌ Guests cannot download
❌ Documents still under review are not downloadable yet`,
  general: `To download: login → find the document → open it → click Download.`
}, ['download', 'pakua', 'get document', 'save document', 'get the file', 'kupakua'])

// ── DOWNLOAD ERROR ─────────────────────────────────────────────────────
addKnowledge('downloadError', {
  error: `If download is not working:
• Ensure you are logged in (guests cannot download)
• Check your internet connection
• Try a different browser (Chrome recommended)
• Disable any download-blocking browser extensions
• Check if your browser is blocking pop-ups
• Try right-clicking the button → "Save link as"

If still failing:
📧 repository@coict.ac.tz`,
  general: `Download problems are usually caused by being logged out, weak connection, or browser settings. Try Chrome on a stable connection.`
}, ['download failed', 'download error', 'cannot download', "can't download", 'download not working'])

// ── SEARCH ─────────────────────────────────────────────────────────────
addKnowledge('search', {
  how: `Steps to search for documents:
1. Go to the search bar at the top of the page
2. Type a keyword, title, author name, or topic
3. Press Enter or click the search icon
4. Browse the results list
5. Use filters (department, year, category) to narrow results
6. Click any result to open the document

Tip: Use specific academic terms for more precise results.`,
  what: `The search feature lets you find documents in the repository using keywords, titles, author names, departments, or topics.`,
  canI: `Yes — anyone can search, including guests. However, downloading search results requires a login.`,
  general: `Use the search bar to find documents by keyword, title, author, or department. Combine with filters for best results.`
}, ['search', 'find document', 'tafuta', 'look for', 'kutafuta', 'searching', 'browse', 'kutafuta hati'])

// ── VOICE SEARCH ───────────────────────────────────────────────────────
addKnowledge('voiceSearch', {
  how: `Steps to use voice search:
1. Click the microphone icon in the search bar
2. Allow microphone access when your browser asks
3. Speak your search query clearly and at normal speed
4. Wait for the system to transcribe your speech
5. The search runs automatically

Best results in Chrome or Edge. Ensure your microphone is not muted.`,
  what: `Voice search lets you speak your query instead of typing. The system converts your voice to text and searches the repository automatically.`,
  canI: `Voice search works if:
✅ Your browser supports it (Chrome or Edge recommended)
✅ You allow microphone access when prompted
✅ Your microphone is working and not muted`,
  general: `Click the microphone icon, speak clearly, and the system will search for you automatically.`
}, ['voice search', 'microphone', 'speak to search', 'sauti', 'mic', 'search by voice'])

// ── FILTER ─────────────────────────────────────────────────────────────
addKnowledge('filter', {
  how: `To filter search results:
1. Run a search first
2. Look for the Filters panel (left side or top of results)
3. Select any combination of:
   • Department (CS&E, IT, ETE, EE, Math, AI&DS)
   • Year of submission
   • Category (Thesis / Project / Paper / Report)
   • Degree level (BSc / MSc / PhD)
   • Author name
4. Results update automatically as you apply filters`,
  what: `Filters let you narrow search results by department, year, category, degree level, or author — so you find exactly what you need faster.`,
  general: `Use the filter panel after searching to narrow results by department, year, category, or degree level.`
}, ['filter', 'advanced search', 'narrow results', 'filter results', 'refine search'])

// ── REGISTER ───────────────────────────────────────────────────────────
addKnowledge('register', {
  how: `Steps to create an account:
1. Go to the login page
2. Click "Create account" or "Register"
3. Enter your full name
4. Enter your email address
5. Create a strong password
6. Select your role: Student or Lecturer
7. Click "Register"
8. Check your email for a verification link
9. Click the link to activate your account
10. Login with your credentials`,
  why: `Creating an account lets you:
• Upload your research documents
• Download documents
• Bookmark and save documents
• Track your submission status
• Get personalized AI recommendations`,
  canI: `Yes — registration is free and open to all CoICT students, lecturers, and staff. You need a valid email address.`,
  general: `Go to the login page → click Register → fill in your details → verify your email → login.`
}, ['register', 'signup', 'sign up', 'create account', 'new account', 'kujisajili', 'kusajili'])

// ── LOGIN ──────────────────────────────────────────────────────────────
addKnowledge('login', {
  how: `Steps to login:
1. Go to the login page
2. Enter your registered email address
3. Enter your password (passwords are case-sensitive)
4. Click "Login"

Forgot your password? Click "Forgot password" below the form.`,
  canI: `You can login if you have a registered and verified account. If your account is not yet verified, check your email for the verification link.`,
  general: `Enter your email and password on the login page and click Login.`
}, ['login', 'sign in', 'log in', 'ingia', 'access account', 'kuingia'])

// ── LOGIN ERROR ────────────────────────────────────────────────────────
addKnowledge('loginError', {
  error: `If you cannot login, check these causes:

• Wrong email — use the exact email you registered with
• Wrong password — passwords are case-sensitive; check CapsLock
• Account not verified — check your inbox and spam for a verification link
• Account deactivated — contact the admin
• Too many failed attempts — wait a few minutes before trying again

To reset your password:
1. Click "Forgot password"
2. Enter your email
3. Check your inbox for a reset link

Still stuck? Contact:
📧 repository@coict.ac.tz
📞 +255 22 2410568`,
  general: `Login problems are usually caused by a wrong email, wrong password, or unverified account. Use "Forgot password" to reset.`
}, ['cannot login', 'login failed', 'login error', 'wrong password', "can't login", 'haiwezi kuingia', 'failed to login'])

// ── PASSWORD RESET ─────────────────────────────────────────────────────
addKnowledge('passwordReset', {
  how: `Steps to reset your password:
1. Click "Forgot password" on the login page
2. Enter the email address linked to your account
3. Click "Send reset link"
4. Open your email inbox (check spam if not found)
5. Click the reset link in the email
6. Enter your new password
7. Confirm the new password
8. Click "Save" — then login with the new password`,
  general: `Click "Forgot password" on the login page, enter your email, and follow the link sent to your inbox.`
}, ['forgot password', 'reset password', 'change password', 'password reset', 'lost password', 'kubadilisha password'])

// ── APPROVAL ───────────────────────────────────────────────────────────
addKnowledge('approval', {
  what: `After you upload a document, it enters a review workflow:
• Pending → your document is awaiting review by a lecturer or admin
• Approved → your document is published and visible to all users
• Rejected → your document needs corrections; read the feedback provided`,
  how: `To check your document approval status:
1. Login to your account
2. Go to "My Submissions"
3. Find your document in the list
4. Check the Status column: Pending / Approved / Rejected`,
  when: `Review typically takes 1–3 working days, depending on reviewer availability. You will be notified when the status changes.`,
  why: `The review process ensures that uploaded documents meet academic quality standards before being made publicly accessible.`,
  general: `After uploading, check "My Submissions" for status: Pending, Approved, or Rejected. Review takes 1–3 working days.`
}, ['approval', 'review', 'pending', 'under review', 'waiting', 'document status', 'inangojea', 'status ya hati'])

// ── REJECTED ───────────────────────────────────────────────────────────
addKnowledge('rejected', {
  what: `A rejected document means a reviewer found issues that must be fixed before it can be approved and published.`,
  how: `If your document was rejected:
1. Login and go to "My Submissions"
2. Find the rejected document
3. Read the reviewer's feedback carefully
4. Make all required corrections:
   • Fix formatting issues
   • Complete missing sections
   • Improve the abstract or metadata
   • Correct citation/referencing errors
5. Re-upload the corrected document
6. Submit again for review`,
  why: `Common rejection reasons:
• Missing or incomplete metadata (title, abstract, keywords)
• Wrong or unsupported file format
• High plagiarism or similarity score
• Incomplete document (missing chapters, references)
• Document does not match the submitted category`,
  general: `Read the rejection feedback in "My Submissions", fix the issues, and resubmit your corrected document.`
}, ['rejected', 'rejection', 'document rejected', 'resubmit', 'why rejected', 'imekataliwa'])

// ── THESIS ─────────────────────────────────────────────────────────────
addKnowledge('thesis', {
  what: `A thesis or dissertation is your final academic research document submitted to complete your degree program. The repository accepts undergraduate (BSc) and postgraduate (MSc/PhD) theses.`,
  how: `To submit your thesis to the repository:
1. Get your supervisor's approval and signature on the declaration page
2. Obtain department clearance if required
3. Convert your final document to PDF format
4. Login to the repository
5. Click Upload → select "Thesis" as the category
6. Fill in all metadata carefully:
   • Full title, abstract, all author names
   • Supervisor name, department, year, keywords
7. Attach your PDF file
8. Click Submit for Review

Ensure your document includes: title page, abstract, all chapters, bibliography, and appendices.`,
  canI: `You can upload your thesis once:
✅ You have a verified account
✅ Your supervisor has approved the final version
✅ Your document is in PDF format
✅ All required metadata is ready`,
  general: `Upload your supervisor-approved thesis as a PDF via the Upload section, selecting "Thesis" as the category.`
}, ['thesis', 'dissertation', 'fyp', 'final year project', 'research project', 'tasnifu', 'kazi ya utafiti', 'bsc project', 'msc thesis', 'phd thesis'])

// ── PLAGIARISM ─────────────────────────────────────────────────────────
addKnowledge('plagiarism', {
  what: `Plagiarism detection checks your document for similarity with other works in the system and external databases. Documents with high similarity scores may be rejected.`,
  how: `To avoid plagiarism issues:
1. Write your research in your own words
2. Properly cite all sources using IEEE or APA style
3. Use quotation marks for any directly copied text
4. Run your document through a plagiarism checker before uploading
   (e.g. Turnitin if available through your department)
5. Ensure your bibliography is complete and accurate`,
  why: `Plagiarism detection protects academic integrity and ensures all research in the repository is original and properly attributed.`,
  general: `Ensure your work is original and properly cited. High similarity scores will cause rejection. Ask your department for access to Turnitin.`
}, ['plagiarism', 'similarity', 'turnitin', 'duplicate', 'copy detection', 'kopi', 'wizi wa kitaaluma'])

// ── CITATION ───────────────────────────────────────────────────────────
addKnowledge('citation', {
  what: `Citation means giving credit to the sources you used in your research. Each department at CoICT has a preferred style.`,
  how: `How to reference in CoICT documents:
• CS&E and IT: use IEEE style (numbered in-text, e.g. [1])
• Social/general research: use APA style (author–date, e.g. Smith, 2020)
• Always include a full reference list at the end
• Use a reference manager like Zotero or Mendeley to organize sources

Confirm the required style with your supervisor.`,
  general: `CS&E and IT use IEEE style; general research uses APA. Always include a full reference list. Confirm with your supervisor.`
}, ['citation', 'referencing', 'bibliography', 'apa', 'ieee', 'reference style', 'marejeo'])

// ── SUPERVISOR ─────────────────────────────────────────────────────────
addKnowledge('supervisor', {
  who: `Your research supervisor is a lecturer assigned to guide your thesis or dissertation. They must approve your final document before you upload it to the repository.`,
  how: `Steps before uploading your thesis:
1. Complete all corrections recommended by your supervisor
2. Get your supervisor's signature on the declaration/approval page
3. Obtain any required department clearance
4. Convert to PDF
5. Upload to the repository`,
  general: `Your supervisor must approve and sign your thesis before you upload it. Get department clearance too if required.`
}, ['supervisor', 'research supervisor', 'supervisor approval', 'msimamizi wa utafiti'])

// ── DEPARTMENTS ────────────────────────────────────────────────────────
addKnowledge('departments', {
  what: `CoICT has these departments:
• Computer Science & Engineering (CS&E)
• Information Technology (IT)
• Electronics & Telecommunications Engineering (ETE)
• Electrical Engineering (EE)
• Mathematics & Statistics
• Artificial Intelligence & Data Science (AI&DS)`,
  general: `CoICT departments: CS&E, IT, ETE, EE, Mathematics & Statistics, and AI & Data Science.`
}, ['departments', 'department list', 'faculties', 'units', 'schools', 'idara'])

addKnowledge('deptCS',   { general: `Computer Science & Engineering (CS&E) covers programming, algorithms, software development, databases, and computer systems. Offers BSc, MSc, and PhD programs.` },
  ['computer science', 'cs&e', 'cse', 'software engineering', 'programming department'])

addKnowledge('deptIT',   { general: `Information Technology (IT) focuses on systems administration, networking, IT management, and enterprise solutions. Offers BSc IT and postgraduate programs.` },
  ['information technology', 'it department', 'bsc it', 'networking department'])

addKnowledge('deptETE',  { general: `Electronics & Telecommunications Engineering (ETE) covers signals, communication systems, embedded systems, and telecommunications networks.` },
  ['electronics', 'telecommunications', 'ete', 'telecom'])

addKnowledge('deptEE',   { general: `Electrical Engineering (EE) covers power systems, control engineering, circuit design, and renewable energy technologies.` },
  ['electrical engineering', 'ee department', 'electrical'])

addKnowledge('deptMath', { general: `Mathematics & Statistics supports quantitative research, data analysis, and mathematical foundations across all CoICT programs.` },
  ['mathematics', 'statistics', 'maths department', 'math'])

addKnowledge('deptAI',   { general: `Artificial Intelligence & Data Science (AI&DS) focuses on machine learning, deep learning, big data, and intelligent systems. It is one of CoICT's newest and fastest-growing departments.` },
  ['artificial intelligence', 'ai department', 'data science', 'machine learning', 'ai&ds'])

// ── PROGRAMS ───────────────────────────────────────────────────────────
addKnowledge('programs', {
  what: `CoICT offers:
• Undergraduate: BSc CS&E, BSc IT, BSc ETE, BSc EE, BSc Math & Stats
• Postgraduate: MSc in all departments
• PhD research programs
• Short courses and professional certifications`,
  general: `CoICT programs include BSc degrees (3–4 years), MSc degrees (1–2 years), and PhD research programs.`
}, ['programs', 'courses offered', 'degrees', 'bsc', 'masters', 'phd', 'qualifications', 'masomo'])

// ── ROLES ──────────────────────────────────────────────────────────────
addKnowledge('roleStudent', {
  what: `As a Student, your account has these permissions:
✅ Upload documents for review
✅ Search and browse all approved documents
✅ Download approved documents
✅ Bookmark favorite documents
✅ View your own submission status
✅ Get AI-powered recommendations`,
  general: `Students can upload, search, download, and bookmark. You can also track the approval status of your submissions.`
}, ['student role', 'student access', 'what can student do', 'student features', 'student permissions'])

addKnowledge('roleLecturer', {
  what: `As a Lecturer, your account has these permissions:
✅ Review and approve or reject student submissions
✅ Add feedback to rejected documents
✅ Access analytics and usage reports
✅ Search and download all documents
✅ View submissions filtered by department`,
  general: `Lecturers review and approve submissions, access analytics, and can search and download all documents.`
}, ['lecturer role', 'lecturer access', 'what can lecturer do', 'supervisor role', 'reviewer'])

addKnowledge('roleAdmin', {
  what: `As an Admin, you have full system control:
✅ Manage all users (add, edit, deactivate)
✅ Manage all documents
✅ Control approval workflows
✅ View system-wide analytics and reports
✅ Configure system settings
✅ Generate and export reports`,
  general: `Admins control the entire system including users, documents, settings, and analytics.`
}, ['admin role', 'administrator', 'admin access', 'system admin', 'manage system'])

addKnowledge('roleGuest', {
  what: `A guest is a visitor who uses the repository without logging in.`,
  canI: `As a guest you can:
✅ Browse and search public documents
✅ View document abstracts and metadata

❌ Cannot download documents
❌ Cannot upload documents
❌ Cannot bookmark documents

Create a free account for full access.`,
  general: `Guests can browse and search but cannot download or upload. Register for a free account to unlock all features.`
}, ['guest', 'without account', 'no login', 'bila account', 'visitor', 'browsing without login'])

// ── FILE TYPES ─────────────────────────────────────────────────────────
addKnowledge('fileTypes', {
  what: `Accepted file formats:
• PDF (.pdf) — strongly recommended
• Word (.doc, .docx)
• PowerPoint (.ppt, .pptx)
• Excel (.xls, .xlsx)
• Plain text (.txt)

Maximum file size: 100MB`,
  canI: `You can upload PDF, DOCX, DOC, PPT, PPTX, XLS, XLSX, and TXT files. Files larger than 100MB or in other formats will be rejected.`,
  general: `Accepted formats: PDF, DOCX, PPT, XLS, TXT. Maximum size: 100MB. PDF is strongly recommended.`
}, ['file type', 'accepted format', 'file format', 'supported format', 'aina ya faili'])

// ── FILE SIZE ──────────────────────────────────────────────────────────
addKnowledge('fileSize', {
  what: `The maximum allowed file size is 100MB per document.`,
  how: `If your file exceeds 100MB:
1. Compress the PDF using iLovePDF (ilovepdf.com) or Adobe Acrobat
2. Reduce image resolution inside the document
3. Remove unnecessary high-resolution images or appendices
4. Save as PDF/A for better compression`,
  general: `Maximum file size is 100MB. Compress large PDFs using iLovePDF or reduce image quality before uploading.`
}, ['file size', 'maximum size', 'file too large', 'size limit', '100mb', 'faili kubwa sana'])

// ── METADATA ───────────────────────────────────────────────────────────
addKnowledge('metadata', {
  what: `Metadata is the information you fill in when uploading a document — it helps others find your work through search.`,
  how: `Required metadata when uploading:
• Title — full official title of your work
• Abstract — 150–300 word summary
• Authors — all contributors
• Department — your CoICT department
• Year — year of submission or publication
• Keywords — 3–7 relevant search terms
• Category — Thesis / Project / Paper / Report
• Degree level — BSc / MSc / PhD / Certificate`,
  why: `Good metadata makes your document discoverable through search. Poor or missing metadata can lead to rejection.`,
  general: `Metadata is the information (title, abstract, authors, keywords, etc.) that makes your document searchable. Fill it in carefully.`
}, ['metadata', 'abstract', 'keywords', 'fill in details', 'document details', 'title field', 'taarifa za hati'])

// ── SECURITY ───────────────────────────────────────────────────────────
addKnowledge('security', {
  what: `The repository uses these security measures:
• Encrypted HTTPS connections
• Hashed passwords (never stored in plain text)
• Role-based access control
• Session management
• Secure file storage

Your personal data is not shared with third parties.`,
  general: `The system uses HTTPS encryption, password hashing, and role-based access. Your data and documents are securely stored.`
}, ['security', 'safe', 'data safe', 'secure', 'privacy', 'faragha', 'usalama'])

// ── CONTACT ────────────────────────────────────────────────────────────
addKnowledge('contact', {
  who: `For support, contact:
📧 Email: repository@coict.ac.tz
📞 Phone: +255 22 2410568
🕐 Office hours: Monday–Friday, 8:00 AM – 5:00 PM

For urgent technical issues, email is fastest.`,
  how: `To contact support:
1. Send an email to repository@coict.ac.tz
2. Include your full name and account email
3. Describe your issue clearly
4. Attach a screenshot if possible
5. State your browser and device type

Or call +255 22 2410568 during office hours.`,
  general: `Contact support at repository@coict.ac.tz or +255 22 2410568, Monday–Friday 8 AM–5 PM.`
}, ['help', 'support', 'contact', 'reach', 'msaada', 'contact us', 'email support', 'phone support'])

// ── BOOKMARK ───────────────────────────────────────────────────────────
addKnowledge('bookmark', {
  how: `To bookmark a document:
1. Open the document page
2. Click the bookmark or star icon (usually top-right of the document card)
3. It saves to "My Bookmarks" in your profile

To view bookmarks: go to your profile menu → My Bookmarks`,
  what: `Bookmarking saves a document to your personal list so you can quickly find it later without searching again.`,
  general: `Click the bookmark icon on any document to save it. Access your bookmarks from your profile menu.`
}, ['bookmark', 'save for later', 'favourite', 'favorites', 'starred', 'alama ya kurasa', 'hifadhi'])

// ── ANALYTICS ──────────────────────────────────────────────────────────
addKnowledge('analytics', {
  what: `Analytics shows usage statistics for the repository, including document views, downloads, uploads by department, and user activity.`,
  who: `Analytics is available to:
• Lecturers — their department's statistics
• Admins — system-wide statistics
• Students — basic stats for their own uploaded documents`,
  how: `To access analytics:
1. Login with a Lecturer or Admin account
2. Go to the Analytics or Dashboard section
3. View charts and reports by department, year, or document category`,
  general: `Analytics (for Lecturers and Admins) shows views, downloads, uploads by department, and user activity.`
}, ['analytics', 'reports', 'statistics', 'dashboard', 'takwimu', 'ripoti'])

// ── RECOMMENDATIONS ────────────────────────────────────────────────────
addKnowledge('recommendations', {
  what: `The AI recommendation system suggests documents you might find useful, based on your recent searches, viewed documents, and your department.`,
  how: `Recommendations appear automatically on:
• Your dashboard (after login)
• Below document pages you open
• In the "Recommended for you" section

The more you use the system, the better the recommendations become.`,
  general: `The system automatically recommends related documents on your dashboard and document pages based on your activity.`
}, ['recommendation', 'suggest', 'similar document', 'ai recommendation', 'related documents', 'mapendekezo'])

// ── GENERAL ERROR ──────────────────────────────────────────────────────
addKnowledge('generalError', {
  error: `If you are experiencing an error:
1. Refresh the page (Ctrl+R or Cmd+R)
2. Clear your browser cache (Ctrl+Shift+Delete)
3. Try a different browser (Chrome recommended)
4. Check your internet connection
5. Wait a few minutes — the server may be temporarily busy
6. Logout and login again

If the error persists, take a screenshot and contact:
📧 repository@coict.ac.tz
📞 +255 22 2410568`,
  general: `Try refreshing the page, clearing your browser cache, or switching to Chrome. Contact support if the problem continues.`
}, ['error', 'not working', 'bug', 'broken', 'haifanyi', 'tatizo', 'slow', 'page not loading', '500', '404', 'server error'])

// ── BROWSER ────────────────────────────────────────────────────────────
addKnowledge('browser', {
  what: `Recommended browsers:
✅ Google Chrome (best experience)
✅ Mozilla Firefox
✅ Microsoft Edge

⚠️ Internet Explorer is not supported and may cause issues.`,
  how: `If the site is not working properly:
1. Update your browser to the latest version
2. Clear cache and cookies (Ctrl+Shift+Delete)
3. Switch to Chrome if you are using another browser
4. Disable browser extensions that may block features`,
  general: `Use Chrome, Firefox, or Edge for best results. Internet Explorer is not supported. Keep your browser updated.`
}, ['browser', 'chrome', 'firefox', 'edge', 'supported browser', 'kivinjari'])

// ── SESSION ────────────────────────────────────────────────────────────
addKnowledge('session', {
  what: `Sessions expire after a period of inactivity for security reasons.`,
  how: `If your session expired:
1. Return to the login page
2. Login again with your credentials
3. Your bookmarks and profile are safe — only your active session ended

Tip: Avoid leaving the system idle for long periods when uploading.`,
  why: `Sessions expire automatically to protect your account if you forget to logout on a shared device.`,
  general: `Session expiry means you need to login again. Your data is safe — just re-login to continue.`
}, ['session expired', 'logged out', 'kicked out', 'timeout', 'session', 'muda wa kikao'])

// ── SWAHILI HELP ───────────────────────────────────────────────────────
addKnowledge('swahiliHelp', {
  general: `Niko hapa kukusaidia! 😊
Unaweza kuniuliza kuhusu:
• Jinsi ya kupakia hati (upload)
• Jinsi ya kutafuta nyaraka
• Akaunti na uandikishaji
• Hali ya hati uliyopakia
• Makosa na matatizo ya mfumo

Niambie unahitaji nini!`
}, ['msaada', 'nisaidie', 'nikusaidie', 'naweza', 'sijui', 'nikusadie', 'tafadhali'])

addKnowledge('swahiliDoc', {
  how: `Kuangalia hali ya hati yako:
1. Ingia kwenye akaunti yako
2. Nenda "My Submissions"
3. Angalia hali:
   • Pending — bado inapitiwa (siku 1–3)
   • Approved — imekubaliwa, inaonekana kwa wote
   • Rejected — soma maoni ya mkaguzi, rekebisha, upaki tena`,
  general: `Nenda "My Submissions" kuona hali ya hati yako: Pending (inangoja), Approved (imekubaliwa), au Rejected (imekataliwa).`
}, ['hati yangu', 'nyaraka zangu', 'kazi yangu', 'thesis yangu', 'tasnifu yangu'])


// ─────────────────────────────────────────────────────────────────────────
// MODULE 7 — TOPIC CLASSIFIER
// Uses keyword exact match, fuzzy match, and semantic scoring.
// Returns best-match topic id or null.
// ─────────────────────────────────────────────────────────────────────────
function classifyTopic(normalizedQuery) {
  let bestId    = null
  let bestScore = 0

  for (const entry of TOPIC_REGISTRY) {
    let score = 0

    // 1) Exact keyword match (highest weight)
    for (const kw of entry.keywords) {
      if (normalizedQuery.includes(kw)) {
        score += 3 + kw.split(' ').length  // longer phrase = higher boost
      }
    }

    // 2) Fuzzy keyword match (medium weight)
    for (const kw of entry.keywords) {
      if (score === 0 && fuzzyIncludes(normalizedQuery, kw)) {
        score += 1.5
      }
    }

    // 3) Semantic / TF cosine similarity (lower weight, continuous)
    const sem = semanticScore(normalizedQuery, entry.corpus)
    score += sem * 2

    if (score > bestScore) {
      bestScore = score
      bestId    = entry.id
    }
  }

  // Minimum confidence threshold — avoids matching on completely unrelated queries
  return bestScore >= 1.0 ? bestId : null
}


// ─────────────────────────────────────────────────────────────────────────
// MODULE 8 — AUTO-LEARNING ENGINE (localStorage)
// Stores unknown/uncertain queries, tracks frequency, surfaces patterns.
// ─────────────────────────────────────────────────────────────────────────
const LEARN_KEY  = 'coict_learn_v1'
const BOOST_KEY  = 'coict_boost_v1'
const MEMORY_KEY = 'coict_memory_v1'

function loadStore(key) {
  try { return JSON.parse(localStorage.getItem(key) || '{}') } catch { return {} }
}
function saveStore(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)) } catch {}
}

/** Record an unknown query for future learning */
function recordUnknown(query, intent) {
  const store = loadStore(LEARN_KEY)
  const norm  = normalizeQuery(query)
  const key   = norm.slice(0, 80) // cap key length

  if (!store[key]) {
    store[key] = { query: norm, intent, count: 0, timestamp: Date.now(), answered: false }
  }
  store[key].count++
  store[key].lastSeen = Date.now()
  saveStore(LEARN_KEY, store)

  // If a query appears 3+ times, boost confidence that we need it
  if (store[key].count >= 3) {
    const boosts = loadStore(BOOST_KEY)
    boosts[key] = (boosts[key] || 0) + 1
    saveStore(BOOST_KEY, boosts)
  }
}

/** Remember a successful query→topic mapping for instant recall */
function rememberMapping(normalizedQuery, topicId) {
  const mem = loadStore(MEMORY_KEY)
  mem[normalizedQuery.slice(0, 100)] = { topicId, ts: Date.now() }
  saveStore(MEMORY_KEY, mem)
}

/** Look up a previous successful mapping */
function recallMapping(normalizedQuery) {
  const mem = loadStore(MEMORY_KEY)
  const hit = mem[normalizedQuery.slice(0, 100)]
  // Expire after 30 days
  if (hit && (Date.now() - hit.ts) < 30 * 24 * 3600 * 1000) return hit.topicId
  return null
}

/**
 * Return all unknown questions for admin review.
 * Returns array sorted by count desc.
 */
 function getUnknownQuestions() {
  const store = loadStore(LEARN_KEY)
  return Object.values(store)
    .sort((a, b) => b.count - a.count)
}

/**
 * Admin can mark an unknown question as answered (once they add the topic).
 */
 function markAnswered(normalizedQuery) {
  const store = loadStore(LEARN_KEY)
  const key   = normalizedQuery.slice(0, 80)
  if (store[key]) { store[key].answered = true; saveStore(LEARN_KEY, store) }
}

/**
 * Record user feedback on a response.
 * positive = true means answer was helpful.
 */
 function recordFeedback(query, topicId, positive) {
  const fb = loadStore('coict_feedback_v1')
  const k  = `${topicId}:${normalizeQuery(query).slice(0, 60)}`
  fb[k] = { topicId, positive, ts: Date.now() }
  saveStore('coict_feedback_v1', fb)
}


// ─────────────────────────────────────────────────────────────────────────
// MODULE 9 — VOICE-TO-INTENT PIPELINE
// Accepts a SpeechRecognition transcript and routes it to the engine.
// Usage in React:
//   const { listening, start, stop, transcript } = useVoiceSearch({
//     onResult: (text) => setInput(text)
//   })
//   // Then just call getLocalAnswer(transcript)
// ─────────────────────────────────────────────────────────────────────────

/**
 * Pre-process a voice transcript before passing to the AI engine.
 * Handles speech artifacts (filler words, incomplete sentences).
 */
 function voiceToIntent(transcript) {
  if (!transcript) return { cleaned: '', intent: 'general', topic: null }

  // Remove common speech filler words
  const fillers = /\b(um|uh|er|like|you know|i mean|kind of|sort of)\b/gi
  let cleaned = transcript.replace(fillers, '').replace(/\s+/g, ' ').trim()

  const norm   = normalizeQuery(cleaned)
  const intent = detectIntent(norm)
  const topic  = classifyTopic(norm)

  return { cleaned, intent, topic }
}


// ─────────────────────────────────────────────────────────────────────────
// MODULE 10 — ANSWER RESOLVER
// Given a topic entry and intent, returns the best answer string.
// ─────────────────────────────────────────────────────────────────────────
const INTENT_PRIORITY = {
  how:     ['how', 'general'],
  what:    ['what', 'general'],
  why:     ['why', 'general'],
  who:     ['who', 'general'],
  when:    ['when', 'general'],
  canI:    ['canI', 'what', 'general'],
  error:   ['error', 'how', 'general'],
  greet:   ['general'],
  general: ['general', 'what', 'how'],
}

function resolveAnswer(topicId, intent) {
  const entry = TOPIC_REGISTRY.find(t => t.id === topicId)
  if (!entry) return null

  const priorities = INTENT_PRIORITY[intent] || ['general']
  for (const key of priorities) {
    if (entry.kb[key]) return entry.kb[key]
  }
  return entry.kb.general || null
}


// ─────────────────────────────────────────────────────────────────────────
// MODULE 11 — SAFE FALLBACK BUILDER
// Returns a helpful "I don't know" message, never a hallucinated answer.
// ─────────────────────────────────────────────────────────────────────────
function buildFallback(query, intent) {
  recordUnknown(query, intent)

  const suggestions = [
    'How do I upload a document?',
    'What is the CoICT repository?',
    'How do I reset my password?',
    'Why was my document rejected?',
    'What file formats are accepted?',
    'How do I search for a thesis?',
  ]

  return `I'm not sure I have a precise answer for that yet.

Could you rephrase your question? Try something like:
${suggestions.map(s => `  • "${s}"`).join('\n')}

Your question has been noted and will help improve this assistant over time.

For immediate help, contact:
📧 repository@coict.ac.tz
📞 +255 22 2410568`
}


// ─────────────────────────────────────────────────────────────────────────
// MODULE 12 — MAIN ENTRY POINT
// This is the single function you call from your React component.
// Drop-in replacement for your old getLocalAnswer().
// ─────────────────────────────────────────────────────────────────────────

/**
 * Main AI answer function.
 * @param {string} rawQuery - the user's message exactly as typed/spoken
 * @returns {string}        - answer text to display in chat
 */
 function getLocalAnswer(rawQuery) {
  if (!rawQuery || !rawQuery.trim()) return "Please type or speak a question."

  const norm   = normalizeQuery(rawQuery)
  const intent = detectIntent(norm)

  // 1) Check memory for recent successful mappings (instant recall)
  const recalled = recallMapping(norm)
  if (recalled) {
    const ans = resolveAnswer(recalled, intent)
    if (ans) return ans
  }

  // 2) Classify topic using keyword + fuzzy + semantic
  const topicId = classifyTopic(norm)

  if (!topicId) {
    return buildFallback(rawQuery, intent)
  }

  // 3) Resolve answer for this topic + intent
  const answer = resolveAnswer(topicId, intent)

  if (!answer) {
    return buildFallback(rawQuery, intent)
  }

  // 4) Store successful mapping in memory for fast recall next time
  rememberMapping(norm, topicId)

  return answer
}


// ─────────────────────────────────────────────────────────────────────────
// USAGE EXAMPLES
// ─────────────────────────────────────────────────────────────────────────
//
// Basic usage (in your React component):
//   import { getLocalAnswer } from './coict-ai-engine'
//   const reply = getLocalAnswer("How do I upload my thesis?")
//
// Voice search integration:
//   import { voiceToIntent, getLocalAnswer } from './coict-ai-engine'
//   const { cleaned } = voiceToIntent(transcript)
//   const reply = getLocalAnswer(cleaned)
//
// Adding new knowledge at runtime:
//   import { addKnowledge } from './coict-ai-engine'
//   addKnowledge('examSchedule', {
//     what: 'Exam schedules are posted on the UDSM student portal.',
//     how:  '1. Visit the portal\n2. Login\n3. Go to Exams → Schedule',
//     general: 'Check the UDSM student portal for exam schedules.',
//   }, ['exam', 'exam schedule', 'exams', 'test dates', 'ratiba ya mtihani'])
//
// Reading unknown questions (for admin panel):
//   import { getUnknownQuestions } from './coict-ai-engine'
//   const unanswered = getUnknownQuestions()
//   // unanswered = [{ query, intent, count, timestamp }, ...]
//
// User feedback:
//   import { recordFeedback } from './coict-ai-engine'
//   recordFeedback("how do i upload", "upload", true)  // thumbs up
//   recordFeedback("how do i upload", "upload", false) // thumbs down


  /* 📩 SEND MESSAGE */
  const sendMessage = (text) => {
    const msg = (text || input).trim()
    if (!msg) return

    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: msg }])
    setLoading(true)

    setTimeout(() => {
      const reply = getLocalAnswer(msg)

      setMessages(prev => [...prev, { role: 'assistant', text: reply }])

      if (voiceMode) speak(reply)

      setLoading(false)
      inputRef.current?.focus()
    }, 400) // simulate thinking
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex flex-col h-full" style={{ maxHeight: '600px' }}>
      {/* Chat header */}
      <div className="flex items-center justify-between p-4 flex-shrink-0"
        style={{ borderBottom: '1px solid var(--border-color)' }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#e91e8c,#5563f5)' }}>
            <Bot size={16} className="text-white" />
          </div>
          <div>
            <p className="font-display font-semibold text-sm"
              style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
              CoICT Assistant
            </p>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>AI-powered · Online</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Voice response toggle */}
          <button onClick={() => setVoiceMode(o => !o)}
            className="p-2 rounded-lg transition-all text-xs flex items-center gap-1"
            style={{
              background: voiceMode ? 'rgba(233,30,140,0.12)' : 'var(--bg-elevated)',
              border: `1px solid ${voiceMode ? 'rgba(233,30,140,0.35)' : 'var(--border-color)'}`,
              color: voiceMode ? 'var(--accent)' : 'var(--text-muted)',
            }}
            title="Toggle voice responses">
            {voiceMode ? <Volume2 size={13} /> : <VolumeX size={13} />}
          </button>
          {/* Stop speech */}
          {speaking && (
            <button onClick={stopSpeech}
              className="p-2 rounded-lg text-xs"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444' }}>
              <VolumeX size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin" style={{ minHeight: 0 }}>
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
              msg.role === 'user'
                ? 'bg-gradient-to-br from-accent to-accent2'
                : msg.isError ? 'bg-red-500/20' : 'bg-gradient-to-br from-purple-600 to-blue-600'
            }`} style={{
              background: msg.role === 'user'
                ? 'linear-gradient(135deg,#e91e8c,#5563f5)'
                : msg.isError ? 'rgba(239,68,68,0.15)' : 'linear-gradient(135deg,#8b5cf6,#5563f5)',
            }}>
              {msg.role === 'user'
                ? <User size={13} className="text-white" />
                : <Bot size={13} className={msg.isError ? 'text-red-400' : 'text-white'} />}
            </div>
            <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
              msg.role === 'user' ? 'rounded-tr-none' : 'rounded-tl-none'
            }`} style={{
              background: msg.role === 'user'
                ? 'linear-gradient(135deg,#e91e8c,#5563f5)'
                : msg.isError ? 'rgba(239,68,68,0.08)' : 'var(--bg-elevated)',
              color: msg.role === 'user' ? '#fff' : msg.isError ? '#fca5a5' : 'var(--text-primary)',
              border: msg.role === 'user' ? 'none' : `1px solid ${msg.isError ? 'rgba(239,68,68,0.25)' : 'var(--border-color)'}`,
            }}>
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg,#8b5cf6,#5563f5)' }}>
              <Bot size={13} className="text-white" />
            </div>
            <div className="px-4 py-3 rounded-2xl rounded-tl-none"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}>
              <div className="flex gap-1 items-center py-1">
                {[0,1,2].map(i => (
                  <span key={i} className="w-2 h-2 rounded-full animate-bounce"
                    style={{ background: 'var(--accent)', animationDelay: `${i*0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="p-4 flex-shrink-0" style={{ borderTop: '1px solid var(--border-color)' }}>
        {/* Voice input feedback */}
        {listening && (
          <div className="flex items-center gap-2 p-2 rounded-xl mb-2 text-xs"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5' }}>
            <div className="flex gap-0.5">{[1,2,3].map(i=>(
              <span key={i} className="w-0.5 rounded-full bg-red-400 animate-pulse"
                style={{ height: `${6+i*3}px`, animationDelay: `${i*0.1}s` }} />
            ))}</div>
            Listening… {transcript && <span className="font-medium">"{transcript}"</span>}
          </div>
        )}

        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about CoICT Repository… (Enter to send)"
            className="input flex-1 resize-none py-3 text-sm"
            style={{ minHeight: '44px', maxHeight: '120px' }}
          />
          {voiceSupported && (
            <button onClick={listening ? stopVoice : startVoice}
              className="px-3 py-2 rounded-xl flex-shrink-0 transition-all"
              style={{
                background: listening ? 'rgba(239,68,68,0.12)' : 'var(--bg-elevated)',
                border: `1px solid ${listening ? 'rgba(239,68,68,0.35)' : 'var(--border-color)'}`,
                color: listening ? '#ef4444' : 'var(--text-muted)',
              }}>
              {listening ? <MicOff size={16} className="animate-pulse" /> : <Mic size={16} />}
            </button>
          )}
          <button onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="px-4 py-2 rounded-xl flex-shrink-0 transition-all disabled:opacity-40"
            style={{ background: 'var(--gradient-accent)', color: 'white' }}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
        <p className="text-xs mt-2 text-center" style={{ color: 'var(--text-muted)' }}>
          AI can make mistakes · For urgent issues: <a href="mailto:repository@coict.ac.tz" style={{ color: 'var(--accent)' }}>repository@coict.ac.tz</a>
        </p>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   MAIN HELP PAGE
   ═══════════════════════════════════════════════════════════ */
export default function HelpPage() {
  const { user } = useAuth()
  const [search,        setSearch]        = useState('')
  const [activeSection, setActiveSection] = useState(null)
  const [chatOpen,      setChatOpen]      = useState(false)

  const allItems = FAQ.flatMap(c => c.items)
  const searchResults = search.length > 2
    ? allItems.filter(i =>
        i.q.toLowerCase().includes(search.toLowerCase()) ||
        i.a.toLowerCase().includes(search.toLowerCase())
      )
    : []

  return (
    <div className="page-container py-8 animate-fade-in">
      {/* Hero */}
      <div className="text-center mb-10 py-10 rounded-2xl relative overflow-hidden"
        style={{ background: 'var(--gradient-mesh)', border: '1px solid var(--border-color)' }}>
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(circle at 50% 50%, rgba(233,30,140,0.1) 0%, transparent 65%)' }} />
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'linear-gradient(135deg,#e91e8c,#5563f5)', boxShadow: '0 0 30px rgba(233,30,140,0.4)' }}>
            <HelpCircle size={28} className="text-white" />
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl mb-3"
            style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
            Help & Support Centre
          </h1>
          <p className="text-sm max-w-md mx-auto mb-6" style={{ color: 'var(--text-secondary)' }}>
            Find answers instantly or chat with our AI assistant — trained on everything about CoICT Repository
          </p>
          {/* Search */}
          <div className="relative max-w-lg mx-auto">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--text-muted)' }} />
            <input type="text" placeholder="Search FAQs…"
              value={search} onChange={e => setSearch(e.target.value)}
              className="input pl-11"
              style={{ background: 'var(--bg-card)' }} />
            {search && (
              <button onClick={() => setSearch('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}>
                <RefreshCw size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* AI Chat button */}
      <div className="mb-8 card p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#8b5cf6,#5563f5)' }}>
            <Bot size={22} className="text-white" />
          </div>
          <div>
            <p className="font-display font-semibold" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
              Ask our AI Assistant
            </p>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Powered by Claude · Answers any question about the platform, CoICT, or research · Supports voice input &amp; voice responses
            </p>
          </div>
        </div>
        <button onClick={() => setChatOpen(o => !o)}
          className="btn-primary flex items-center gap-2 text-sm flex-shrink-0">
          <MessageCircle size={15} />
          {chatOpen ? 'Close Chat' : 'Chat with AI'}
        </button>
      </div>

      {/* AI Chat panel */}
      {chatOpen && (
        <div className="card overflow-hidden mb-8 animate-slide-up">
          <AIChat />
        </div>
      )}

      {/* Search results */}
      {search.length > 2 && (
        <div className="mb-8">
          <h2 className="font-display font-semibold text-lg mb-4"
            style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
            Search results for "{search}" ({searchResults.length} found)
          </h2>
          {searchResults.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="text-sm mb-3" style={{ color: 'var(--text-muted)' }}>
                No matching questions found.
              </p>
              <button onClick={() => setChatOpen(true)} className="btn-primary text-sm flex items-center gap-2 mx-auto">
                <Bot size={14} /> Ask AI Assistant
              </button>
            </div>
          ) : (
            <div className="card p-6">
              {searchResults.map((item, i) => <FAQItem key={i} q={item.q} a={item.a} />)}
            </div>
          )}
        </div>
      )}

      {/* FAQ grid */}
      {!search && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-10">
          {FAQ.map((section, si) => (
            <div key={si} className="card overflow-hidden">
              <button
                className="w-full flex items-center justify-between p-5 text-left transition-colors"
                style={{ borderBottom: activeSection === si ? '1px solid var(--border-color)' : 'none' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                onClick={() => setActiveSection(activeSection === si ? null : si)}>
                <h3 className="font-display font-semibold"
                  style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
                  {section.cat}
                  <span className="ml-2 text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
                    ({section.items.length})
                  </span>
                </h3>
                {activeSection === si
                  ? <ChevronUp size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                  : <ChevronDown size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />}
              </button>
              {activeSection === si && (
                <div className="p-5 pt-2 animate-fade-in">
                  {section.items.map((item, ii) => <FAQItem key={ii} q={item.q} a={item.a} />)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Contact section */}
      <div className="card p-8">
        <div className="text-center mb-6">
          <h3 className="font-display font-bold text-xl mb-2"
            style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
            Still need help?
          </h3>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Reach out to the CoICT Repository support team directly
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {[
            { Icon: Mail,    label: 'Email',    value: 'repository@coict.ac.tz',          href: 'mailto:repository@coict.ac.tz',       color: '#e91e8c' },
            { Icon: Phone,   label: 'Phone',    value: '+255 22 2410568',                  href: 'tel:+255222410568',                    color: '#10b981' },
            { Icon: MapPin,  label: 'Address',  value: 'CoICT Building, UDSM, Dar es Salaam', href: 'https://maps.google.com/?q=University+of+Dar+es+Salaam', color: '#0ea5e9' },
          ].map(c => (
            <a key={c.label} href={c.href} target={c.label === 'Address' ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="flex items-start gap-3 p-4 rounded-xl transition-all"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = `${c.color}40`}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${c.color}15` }}>
                <c.Icon size={16} style={{ color: c.color }} />
              </div>
              <div>
                <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--text-muted)' }}>{c.label}</p>
                <p className="text-sm" style={{ color: 'var(--text-primary)' }}>{c.value}</p>
              </div>
            </a>
          ))}
        </div>
        <div className="text-center">
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Support hours: Monday–Friday · 8:00 AM – 5:00 PM East Africa Time (EAT)
          </p>
        </div>
      </div>
    </div>
  )
}

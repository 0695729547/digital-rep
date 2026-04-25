import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  HelpCircle, ChevronDown, ChevronUp, Search, Upload,
  BookOpen, Shield, Bell, Download, FileText, Users,
  MessageCircle, ExternalLink,
} from 'lucide-react'

const FAQ_DATA = {
  general: {
    icon: HelpCircle,
    label: 'General',
    color: '#5563f5',
    items: [
      {
        q: 'What is the CoICT Digital Repository?',
        a: 'The CoICT Digital Repository is an academic research management platform for the College of Information and Communication Technology (CoICT) at the University of Dar es Salaam. It allows students, lecturers, and administrators to upload, discover, and manage academic research papers, theses, and project reports.',
      },
      {
        q: 'Who can access the repository?',
        a: 'The repository is accessible to registered CoICT students, lecturers, and administrators. Some content may be accessible publicly after approval, but uploading and advanced features require an account.',
      },
      {
        q: 'What file formats are accepted?',
        a: 'Currently only PDF files are accepted, with a maximum size of 50 MB per file. This ensures consistent viewing across all devices.',
      },
    ],
  },
  uploading: {
    icon: Upload,
    label: 'Uploading',
    color: '#10b981',
    items: [
      {
        q: 'How do I upload a research document?',
        a: 'Navigate to "Upload Paper" in the sidebar. Fill in all required fields (title, abstract, authors, department, category, year) and drag-and-drop or browse for your PDF file. Click "Submit for Review" — your document will be reviewed by an admin before being published.',
      },
      {
        q: 'How long does approval take?',
        a: 'Admin review typically takes 1–3 business days. You will receive an in-app notification once your document is approved or rejected. Check "My Submissions" to monitor the status.',
      },
      {
        q: 'What happens if my document is rejected?',
        a: 'If rejected, you will receive a notification with the reason. Review the feedback, make necessary improvements, and re-submit the document. Common reasons include insufficient abstract length, missing metadata, or content not meeting academic standards.',
      },
      {
        q: 'Can I edit my document after uploading?',
        a: 'Yes, you can edit the metadata (title, abstract, keywords, etc.) of your document at any time from "My Submissions". The document will be re-reviewed if it was already approved.',
      },
    ],
  },
  search: {
    icon: Search,
    label: 'Search & Discovery',
    color: '#0ea5e9',
    items: [
      {
        q: 'How does the search work?',
        a: 'The repository uses full-text MongoDB search across titles, abstracts, keywords, authors, and departments. You can also use filters to narrow by department, category, year, or specific keywords. Results can be sorted by newest, most viewed, or most downloaded.',
      },
      {
        q: 'How are recommendations generated?',
        a: 'Recommendations are personalised based on your viewing history — the system analyses keywords and categories of papers you have read and surfaces similar content. New users see the most popular papers until enough history is built up.',
      },
      {
        q: 'How do I save papers to read later?',
        a: 'Click the bookmark icon (🔖) on any document card or document detail page to save it to your bookmarks. Access all saved papers from "Saved Papers" in the sidebar.',
      },
    ],
  },
  roles: {
    icon: Users,
    label: 'Roles & Permissions',
    color: '#e91e8c',
    items: [
      {
        q: 'What can a Student do?',
        a: 'Students can upload research papers, search and download documents, bookmark papers, view their submission statistics, and receive personalised recommendations.',
      },
      {
        q: 'What additional features do Lecturers have?',
        a: 'Lecturers have all student permissions plus access to the Supervision section: viewing all student submissions by department, a review queue for pending documents, research analytics with charts, and the ability to generate and export reports in CSV format.',
      },
      {
        q: 'What does an Admin control?',
        a: 'Administrators have full system control: approving or rejecting submissions with feedback, managing all users (activate/deactivate, change roles), creating and managing document categories, viewing comprehensive system analytics, and generating reports across all time periods.',
      },
    ],
  },
  technical: {
    icon: Shield,
    label: 'Technical & Security',
    color: '#8b5cf6',
    items: [
      {
        q: 'Is my data secure?',
        a: 'Yes. Passwords are hashed using bcrypt with 12 salt rounds. All API communication uses JWT authentication tokens. The system includes rate limiting, input validation, and secure HTTP headers via Helmet.js.',
      },
      {
        q: 'Can I change my password?',
        a: 'Yes. Go to Profile → Security tab → Change Password. You will need to enter your current password to set a new one (minimum 6 characters).',
      },
      {
        q: 'How do I switch between dark and light mode?',
        a: 'Click the sun/moon icon (☀️/🌙) in the top of the sidebar or in the mobile header. Your preference is saved automatically and persists between sessions.',
      },
    ],
  },
}

function AccordionItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ borderBottom: '1px solid var(--border-color)' }}>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-4 text-left gap-4 transition-colors"
        onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-primary)'}>
        <span className="font-medium text-sm" style={{ color: 'inherit' }}>{q}</span>
        {open
          ? <ChevronUp size={16} className="flex-shrink-0" style={{ color: 'var(--accent)' }} />
          : <ChevronDown size={16} className="flex-shrink-0" style={{ color: 'var(--text-muted)' }} />}
      </button>
      {open && (
        <div className="pb-4 pr-8 animate-fade-in">
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{a}</p>
        </div>
      )}
    </div>
  )
}

export default function HelpPage() {
  const { user } = useAuth()
  const [activeSection, setActiveSection] = useState('general')
  const [searchQuery, setSearchQuery] = useState('')

  const allItems = Object.values(FAQ_DATA).flatMap(s => s.items)
  const searchResults = searchQuery.length > 2
    ? allItems.filter(item =>
        item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.a.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : []

  return (
    <div className="page-container py-8 animate-fade-in">
      {/* Hero */}
      <div className="text-center mb-12 py-8 rounded-2xl relative overflow-hidden"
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
            How can we help?
          </h1>
          <p className="text-sm max-w-md mx-auto mb-6" style={{ color: 'var(--text-secondary)' }}>
            Find answers to common questions about the CoICT Digital Repository
          </p>

          {/* Search */}
          <div className="relative max-w-md mx-auto">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search frequently asked questions…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="input pl-11 text-center"
              style={{ background: 'var(--bg-card)' }}
            />
          </div>
        </div>
      </div>

      {/* Search results */}
      {searchQuery.length > 2 && (
        <div className="mb-8">
          <h2 className="font-display font-semibold text-lg mb-4"
            style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
            Search results for "{searchQuery}" ({searchResults.length})
          </h2>
          {searchResults.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No matching questions found. Try different keywords.</p>
            </div>
          ) : (
            <div className="card p-6">
              {searchResults.map((item, i) => (
                <AccordionItem key={i} q={item.q} a={item.a} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Category tabs + FAQ */}
      {!searchQuery && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Category nav */}
          <div className="lg:col-span-1">
            <div className="card p-3 sticky top-4">
              <p className="text-xs font-semibold uppercase tracking-wider px-3 py-2"
                style={{ color: 'var(--text-muted)', fontFamily: 'Syne,sans-serif' }}>
                Categories
              </p>
              {Object.entries(FAQ_DATA).map(([key, section]) => (
                <button key={key}
                  onClick={() => setActiveSection(key)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
                  style={{
                    background: activeSection === key ? `${section.color}15` : 'transparent',
                    border: `1px solid ${activeSection === key ? `${section.color}30` : 'transparent'}`,
                    color: activeSection === key ? section.color : 'var(--text-secondary)',
                    marginBottom: '2px',
                  }}>
                  <section.icon size={15} style={{ color: activeSection === key ? section.color : 'var(--text-muted)' }} />
                  {section.label}
                  <span className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>
                    {FAQ_DATA[key].items.length}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* FAQ content */}
          <div className="lg:col-span-3">
            {Object.entries(FAQ_DATA).map(([key, section]) => (
              activeSection === key && (
                <div key={key}>
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: `${section.color}15`, border: `1px solid ${section.color}25` }}>
                      <section.icon size={18} style={{ color: section.color }} />
                    </div>
                    <div>
                      <h2 className="font-display font-bold text-xl"
                        style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
                        {section.label}
                      </h2>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {section.items.length} questions
                      </p>
                    </div>
                  </div>
                  <div className="card p-6">
                    {section.items.map((item, i) => (
                      <AccordionItem key={i} q={item.q} a={item.a} />
                    ))}
                  </div>
                </div>
              )
            ))}
          </div>
        </div>
      )}

      {/* Contact section */}
      <div className="mt-12 card p-8 text-center">
        <MessageCircle size={32} className="mx-auto mb-3" style={{ color: 'var(--accent)' }} />
        <h3 className="font-display font-bold text-lg mb-2"
          style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
          Still need help?
        </h3>
        <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>
          Contact the CoICT Repository support team
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <a href="mailto:repository@coict.ac.tz"
            className="btn-primary flex items-center gap-2 text-sm">
            Email Support
          </a>
          {user?.role === 'admin' && (
            <Link to="/admin" className="btn-secondary flex items-center gap-2 text-sm">
              <Shield size={14} /> Admin Panel
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

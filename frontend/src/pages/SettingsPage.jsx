import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import {
  Sun, Moon, Bell, Shield, Eye, Download, Bookmark,
  Globe, Monitor, Smartphone, Save, Check, Palette,
} from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const Toggle = ({ value, onChange, label, description }) => (
  <div className="flex items-center justify-between py-4"
    style={{ borderBottom: '1px solid var(--border-color)' }}>
    <div className="flex-1 min-w-0 pr-4">
      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{label}</p>
      {description && <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{description}</p>}
    </div>
    <button
      onClick={() => onChange(!value)}
      className="relative w-11 h-6 rounded-full transition-all duration-200 flex-shrink-0"
      style={{ background: value ? 'var(--accent)' : 'var(--bg-elevated)', border: `1px solid ${value ? 'transparent' : 'var(--border-color)'}` }}>
      <div className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all duration-200"
        style={{ left: value ? 'calc(100% - 1.375rem)' : '2px' }} />
    </button>
  </div>
)

const Section = ({ icon: Icon, title, children }) => (
  <div className="card p-6 mb-5">
    <h3 className="font-display font-semibold text-base mb-5 flex items-center gap-2"
      style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
      <Icon size={16} style={{ color: 'var(--accent)' }} />
      {title}
    </h3>
    {children}
  </div>
)

export default function SettingsPage() {
  const { user } = useAuth()
  const { theme, toggleTheme } = useTheme()

  const [prefs, setPrefs] = useState({
    emailNotifications: true,
    inAppNotifications: true,
    newResearchAlerts: true,
    approvalNotifications: true,
    weeklyDigest: false,
    publicProfile: true,
    showDownloadCount: true,
    showViewCount: true,
    autoSaveBookmarks: false,
    compactView: false,
    fontSize: 'medium',
    accentColor: '#e91e8c',
  })

  const set = (k, v) => setPrefs(p => ({ ...p, [k]: v }))
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    localStorage.setItem('coict_prefs', JSON.stringify(prefs))
    setSaved(true)
    toast.success('Settings saved!')
    setTimeout(() => setSaved(false), 2000)
  }

  const ACCENT_COLORS = [
    '#e91e8c', '#5563f5', '#10b981', '#f59e0b',
    '#0ea5e9', '#8b5cf6', '#ef4444', '#14b8a6',
  ]

  return (
    <div className="page-container py-8 max-w-3xl animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl mb-1"
            style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
            Settings
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Customise your CoICT Repository experience
          </p>
        </div>
        <button onClick={handleSave}
          className="btn-primary flex items-center gap-2 text-sm px-5 py-2.5">
          {saved ? <><Check size={14} /> Saved!</> : <><Save size={14} /> Save Changes</>}
        </button>
      </div>

      {/* Appearance */}
      <Section icon={Palette} title="Appearance">
        <div className="flex items-center justify-between py-4"
          style={{ borderBottom: '1px solid var(--border-color)' }}>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Theme</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Choose between dark and light mode
            </p>
          </div>
          <div className="flex gap-2">
            {[['dark', Moon, 'Dark'], ['light', Sun, 'Light']].map(([t, Icon, label]) => (
              <button key={t}
                onClick={() => theme !== t && toggleTheme()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all"
                style={{
                  background: theme === t ? 'rgba(233,30,140,0.15)' : 'var(--bg-elevated)',
                  border: `1px solid ${theme === t ? 'rgba(233,30,140,0.4)' : 'var(--border-color)'}`,
                  color: theme === t ? 'var(--accent)' : 'var(--text-secondary)',
                  fontFamily: 'Syne,sans-serif',
                }}>
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>
        </div>

        <div className="py-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <p className="text-sm font-medium mb-3" style={{ color: 'var(--text-primary)' }}>Font Size</p>
          <div className="flex gap-2">
            {['small', 'medium', 'large'].map(s => (
              <button key={s}
                onClick={() => set('fontSize', s)}
                className="px-4 py-2 rounded-xl text-sm capitalize transition-all"
                style={{
                  background: prefs.fontSize === s ? 'rgba(233,30,140,0.15)' : 'var(--bg-elevated)',
                  border: `1px solid ${prefs.fontSize === s ? 'rgba(233,30,140,0.4)' : 'var(--border-color)'}`,
                  color: prefs.fontSize === s ? 'var(--accent)' : 'var(--text-secondary)',
                }}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="py-4">
          <p className="text-sm font-medium mb-3" style={{ color: 'var(--text-primary)' }}>Compact View</p>
          <Toggle value={prefs.compactView} onChange={v => set('compactView', v)}
            label="Compact document cards" description="Show smaller cards in grid views" />
        </div>
      </Section>

      {/* Notifications */}
      <Section icon={Bell} title="Notifications">
        <Toggle value={prefs.inAppNotifications}  onChange={v => set('inAppNotifications', v)}
          label="In-app notifications" description="Show notification badges and alerts in the app" />
        <Toggle value={prefs.approvalNotifications} onChange={v => set('approvalNotifications', v)}
          label="Document approval alerts" description="Notify me when my submissions are approved or rejected" />
        <Toggle value={prefs.newResearchAlerts} onChange={v => set('newResearchAlerts', v)}
          label="New research alerts" description="Alert me when new papers match my interests" />
        <Toggle value={prefs.weeklyDigest} onChange={v => set('weeklyDigest', v)}
          label="Weekly digest" description="Receive a weekly summary of trending research" />
      </Section>

      {/* Privacy */}
      <Section icon={Shield} title="Privacy">
        <Toggle value={prefs.publicProfile} onChange={v => set('publicProfile', v)}
          label="Public profile" description="Allow others to see your profile and publications" />
        <Toggle value={prefs.showViewCount} onChange={v => set('showViewCount', v)}
          label="Show view counts" description="Display view statistics on your documents" />
        <Toggle value={prefs.showDownloadCount} onChange={v => set('showDownloadCount', v)}
          label="Show download counts" description="Display download statistics on your documents" />
      </Section>

      {/* Library */}
      <Section icon={Bookmark} title="Library Preferences">
        <Toggle value={prefs.autoSaveBookmarks} onChange={v => set('autoSaveBookmarks', v)}
          label="Auto-bookmark viewed docs" description="Automatically save every document you open" />
      </Section>

      {/* About */}
      <div className="card p-6">
        <h3 className="font-display font-semibold text-base mb-4 flex items-center gap-2"
          style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
          <Monitor size={16} style={{ color: 'var(--accent)' }} />
          About
        </h3>
        <div className="space-y-3">
          {[
            ['Application', 'CoICT Digital Repository'],
            ['Version', '2.0.0'],
            ['Role', user?.role || '—'],
            ['User ID', user?._id?.slice(-8) || '—'],
            ['Institution', 'CoICT – University of Dar es Salaam'],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between py-2"
              style={{ borderBottom: '1px solid var(--border-color)' }}>
              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{k}</span>
              <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import { useTextToSpeech } from '../../hooks/useVoice'
import {
  Volume2, VolumeX, Play, Pause, Square, RotateCcw,
  ChevronDown, BookOpen, Settings2, X,
} from 'lucide-react'

export default function DocumentReader({ title, abstract, isOpen, onClose }) {
  const {
    speaking, paused, speak, pause, resume, stop, repeatCurrent,
    rate, setRate, voice, setVoice, voices, supported,
  } = useTextToSpeech()

  const [showSettings, setShowSettings] = useState(false)
  const [readMode,     setReadMode]     = useState('abstract') // abstract | full

  useEffect(() => {
    return () => stop()
  }, [])

  useEffect(() => {
    if (!isOpen) stop()
  }, [isOpen])

  if (!isOpen) return null

  if (!supported) {
    return (
      <div className="fixed bottom-6 right-6 z-50 w-80 card p-5 animate-slide-up">
        <div className="flex items-start justify-between mb-3">
          <p className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
            Document Reader
          </p>
          <button onClick={onClose} style={{ color: 'var(--text-muted)' }}><X size={16} /></button>
        </div>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Text-to-speech is not supported in your browser. Try Chrome or Edge.
        </p>
      </div>
    )
  }

  const textToRead = `${title}. Abstract. ${abstract}`

  const handlePlay = () => {
    if (paused) {
      resume()
    } else if (!speaking) {
      speak(textToRead)
    }
  }

  const englishVoices = voices.filter(v => v.lang.startsWith('en'))

  return (
    <div className="fixed bottom-6 right-6 z-50 w-80 card p-5 animate-slide-up shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: speaking ? 'rgba(16,185,129,0.15)' : 'var(--bg-elevated)' }}>
            <BookOpen size={14} style={{ color: speaking ? '#10b981' : 'var(--text-muted)' }} />
          </div>
          <p className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif' }}>
            Document Reader
          </p>
          {speaking && !paused && (
            <span className="flex gap-0.5 items-center">
              {[1,2,3].map(i => (
                <span key={i} className="w-0.5 rounded-full bg-emerald-400 animate-pulse"
                  style={{ height: `${8 + i * 3}px`, animationDelay: `${i * 0.15}s` }} />
              ))}
            </span>
          )}
        </div>
        <button onClick={() => { stop(); onClose() }} style={{ color: 'var(--text-muted)' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
          <X size={16} />
        </button>
      </div>

      {/* Now reading */}
      <p className="text-xs mb-4 line-clamp-2" style={{ color: 'var(--text-muted)' }}>
        {speaking ? `Reading: "${title}"` : 'Press play to hear this document'}
      </p>

      {/* Main controls */}
      <div className="flex items-center justify-center gap-3 mb-4">
        {/* Repeat */}
        <button onClick={repeatCurrent} disabled={!speaking}
          className="p-2.5 rounded-xl transition-all disabled:opacity-30"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
          title="Repeat current section">
          <RotateCcw size={15} />
        </button>

        {/* Play / Pause */}
        <button
          onClick={speaking && !paused ? pause : handlePlay}
          className="w-12 h-12 rounded-full flex items-center justify-center transition-all hover:scale-105"
          style={{ background: 'var(--gradient-accent)', boxShadow: '0 0 16px rgba(233,30,140,0.35)' }}>
          {speaking && !paused
            ? <Pause size={20} className="text-white" />
            : <Play  size={20} className="text-white ml-0.5" />}
        </button>

        {/* Stop */}
        <button onClick={stop} disabled={!speaking}
          className="p-2.5 rounded-xl transition-all disabled:opacity-30"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
          title="Stop reading">
          <Square size={15} />
        </button>
      </div>

      {/* Speed control */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Speed</span>
          <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{rate.toFixed(1)}×</span>
        </div>
        <input type="range" min="0.5" max="2" step="0.1" value={rate}
          onChange={e => setRate(parseFloat(e.target.value))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{ accentColor: 'var(--accent)' }} />
        <div className="flex justify-between text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
          <span>0.5×</span><span>1×</span><span>2×</span>
        </div>
      </div>

      {/* Voice selector */}
      {englishVoices.length > 1 && (
        <div>
          <label className="text-xs mb-1 block" style={{ color: 'var(--text-muted)' }}>Voice</label>
          <select
            value={voice?.name || ''}
            onChange={e => setVoice(voices.find(v => v.name === e.target.value) || null)}
            className="select text-xs py-2">
            {englishVoices.map(v => (
              <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
            ))}
          </select>
        </div>
      )}
    </div>
  )
}

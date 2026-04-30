import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * useVoiceSearch
 * Cross-browser speech recognition hook.
 * Returns: { listening, transcript, error, start, stop, supported }
 */
export function useVoiceSearch({ onResult, lang = 'en-US' } = {}) {
  const [listening,  setListening]  = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error,      setError]      = useState(null)
  const recognitionRef = useRef(null)

  const supported = typeof window !== 'undefined' &&
    !!(window.SpeechRecognition || window.webkitSpeechRecognition)

  useEffect(() => {
    if (!supported) return

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    const rec = new SR()
    rec.continuous        = false
    rec.interimResults    = true
    rec.lang              = lang
    rec.maxAlternatives   = 1

    rec.onstart  = () => { setListening(true); setError(null) }
    rec.onend    = () => setListening(false)
    rec.onerror  = (e) => {
      setListening(false)
      const msgs = {
        'not-allowed':  'Microphone permission denied. Please allow microphone access.',
        'no-speech':    'No speech detected. Please try again.',
        'network':      'Network error during voice recognition.',
        'aborted':      '',
      }
      setError(msgs[e.error] || `Voice error: ${e.error}`)
    }
    rec.onresult = (e) => {
      const t = Array.from(e.results)
        .map(r => r[0].transcript)
        .join('')
      setTranscript(t)
      if (e.results[e.results.length - 1].isFinal && onResult) {
        onResult(t)
      }
    }

    recognitionRef.current = rec
    return () => rec.abort()
  }, [supported, lang])

  const start = useCallback(() => {
    if (!supported || listening) return
    setTranscript('')
    setError(null)
    try { recognitionRef.current?.start() }
    catch { /* already started */ }
  }, [supported, listening])

  const stop = useCallback(() => {
    recognitionRef.current?.stop()
  }, [])

  return { listening, transcript, error, start, stop, supported }
}

/**
 * useTextToSpeech
 * Browser TTS for document reading.
 * Returns: { speaking, paused, speak, pause, resume, stop, rate, setRate, voice, setVoice, voices }
 */
export function useTextToSpeech() {
  const [speaking, setSpeaking] = useState(false)
  const [paused,   setPaused]   = useState(false)
  const [rate,     setRate]     = useState(1)
  const [voice,    setVoice]    = useState(null)
  const [voices,   setVoices]   = useState([])
  const utterRef   = useRef(null)
  const chunksRef  = useRef([])
  const chunkIdxRef = useRef(0)

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => {
    if (!supported) return
    const load = () => {
      const vs = window.speechSynthesis.getVoices()
      setVoices(vs)
      // Default to English voice
      const eng = vs.find(v => v.lang.startsWith('en') && v.localService)
      if (eng) setVoice(eng)
    }
    load()
    window.speechSynthesis.addEventListener('voiceschanged', load)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load)
  }, [supported])

  const speak = useCallback((text, onEnd) => {
    if (!supported || !text) return
    window.speechSynthesis.cancel()

    // Split into ~200-char chunks at sentence boundaries
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text]
    const chunks    = []
    let   current   = ''
    for (const s of sentences) {
      if ((current + s).length > 200) {
        if (current) chunks.push(current.trim())
        current = s
      } else { current += ' ' + s }
    }
    if (current.trim()) chunks.push(current.trim())

    chunksRef.current   = chunks
    chunkIdxRef.current = 0

    const speakChunk = (idx) => {
      if (idx >= chunks.length) {
        setSpeaking(false)
        setPaused(false)
        if (onEnd) onEnd()
        return
      }
      const utt = new SpeechSynthesisUtterance(chunks[idx])
      utt.rate  = rate
      utt.pitch = 1
      if (voice) utt.voice = voice
      utt.onend = () => speakChunk(idx + 1)
      utt.onerror = () => { setSpeaking(false); setPaused(false) }
      utterRef.current       = utt
      chunkIdxRef.current    = idx
      setSpeaking(true)
      setPaused(false)
      window.speechSynthesis.speak(utt)
    }

    speakChunk(0)
  }, [supported, rate, voice])

  const pause  = useCallback(() => { window.speechSynthesis.pause(); setPaused(true) }, [])
  const resume = useCallback(() => { window.speechSynthesis.resume(); setPaused(false) }, [])
  const stop   = useCallback(() => { window.speechSynthesis.cancel(); setSpeaking(false); setPaused(false) }, [])

  const repeatCurrent = useCallback(() => {
    if (!utterRef.current || !chunksRef.current.length) return
    window.speechSynthesis.cancel()
    const utt = new SpeechSynthesisUtterance(chunksRef.current[chunkIdxRef.current] || '')
    utt.rate  = rate
    if (voice) utt.voice = voice
    utterRef.current = utt
    window.speechSynthesis.speak(utt)
    setSpeaking(true)
    setPaused(false)
  }, [rate, voice])

  return { speaking, paused, speak, pause, resume, stop, repeatCurrent, rate, setRate, voice, setVoice, voices, supported }
}

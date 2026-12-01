import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, Headphones, Pause, Play, Repeat2, Volume2 } from 'lucide-react'
import { browserSpeechAvailable, findArabicVoice, makeArabicUtterance } from '../lib/browserSpeech'

interface AudioPlayerProps {
  text: string
  compact?: boolean
}

export default function AudioPlayer({ text, compact = false }: AudioPlayerProps) {
  const [speed, setSpeed] = useState<'slow' | 'normal'>('slow')
  const [isPlaying, setIsPlaying] = useState(false)
  const [message, setMessage] = useState('')
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [volume, setVolume] = useState(0.85)
  const supported = browserSpeechAvailable()

  useEffect(() => {
    if (!supported) return
    const synth = window.speechSynthesis
    const refreshVoices = () => setVoices(synth.getVoices())
    refreshVoices()
    synth.addEventListener('voiceschanged', refreshVoices)
    return () => {
      synth.removeEventListener('voiceschanged', refreshVoices)
      synth.cancel()
    }
  }, [supported])

  useEffect(() => {
    if (supported) window.speechSynthesis.cancel()
    setIsPlaying(false)
    setMessage('')
  }, [text, supported])

  const arabicVoice = useMemo(() => findArabicVoice(voices), [voices])
  const canPlay = supported && Boolean(text.trim())
  const sourceLabel = arabicVoice
    ? `Suara Arab browser · ${arabicVoice.name}`
    : 'Suara Arab otomatis dari browser'

  const speak = () => {
    if (!supported) {
      setMessage('Browser ini belum mendukung pembacaan suara. Coba buka website menggunakan Chrome atau Microsoft Edge terbaru.')
      return
    }
    if (!text.trim()) {
      setMessage('Teks audio untuk materi ini belum tersedia.')
      return
    }

    const synth = window.speechSynthesis
    synth.cancel()
    const utterance = makeArabicUtterance(text, voices, speed === 'slow' ? 0.78 : 1, volume)
    utterance.onstart = () => { setIsPlaying(true); setMessage('') }
    utterance.onend = () => setIsPlaying(false)
    utterance.onerror = (event) => {
      setIsPlaying(false)
      const detail = event.error === 'not-allowed'
        ? 'Izinkan suara di browser, lalu tekan tombol putar kembali.'
        : 'Suara Arab belum tersedia pada perangkat ini. Aktifkan atau pasang Arabic speech voice pada pengaturan bahasa perangkat.'
      setMessage(detail)
    }
    synth.speak(utterance)
  }

  const togglePlayback = () => {
    if (!supported) { speak(); return }
    const synth = window.speechSynthesis
    if (synth.speaking && !synth.paused) {
      synth.pause()
      setIsPlaying(false)
    } else if (synth.paused) {
      synth.resume()
      setIsPlaying(true)
    } else {
      speak()
    }
  }

  const replay = () => {
    if (supported) window.speechSynthesis.cancel()
    setIsPlaying(false)
    speak()
  }

  return (
    <div className={`audio-player ${compact ? 'audio-player-compact' : ''}`}>
      <div className={`audio-icon ${isPlaying ? 'speaking' : ''}`}><Headphones size={compact ? 18 : 22}/></div>
      <div className="audio-copy">
        <strong>{compact ? 'Dengarkan audio soal' : 'Audio Bahasa Arab'}</strong>
        <span>{sourceLabel}</span>
      </div>
      <button className="audio-play" onClick={togglePlayback} type="button" aria-label={isPlaying ? 'Jeda audio' : 'Putar audio'} disabled={!canPlay}>
        {isPlaying ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
      </button>
      <div className="audio-speed-control" aria-label="Kecepatan audio">
        <button className={speed === 'slow' ? 'active' : ''} onClick={() => setSpeed('slow')} type="button">0,78×</button>
        <button className={speed === 'normal' ? 'active' : ''} onClick={() => setSpeed('normal')} type="button">1×</button>
      </div>
      <button className="audio-replay" onClick={replay} type="button" aria-label="Ulangi audio" disabled={!canPlay}><Repeat2 size={16}/></button>
      <Volume2 className="audio-volume" size={16}/>
      <input className="audio-volume-range" type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => setVolume(Number(event.target.value))} aria-label="Atur volume" />
      {message && <p className="audio-message" role="status"><AlertCircle size={14}/>{message}</p>}
      {!message && canPlay && <p className="audio-hint"><CheckCircle2 size={13}/> Dibacakan langsung oleh browser. Ketersediaan suara dan aksen Arab mengikuti perangkat.</p>}
      {!canPlay && !message && <p className="audio-message" role="status"><AlertCircle size={14}/> Fitur suara belum didukung browser ini.</p>}
    </div>
  )
}

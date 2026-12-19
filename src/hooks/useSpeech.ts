import { useCallback, useEffect, useState } from 'react'
import { t } from '../lib/language'

export function useSpeech() {
  const [error, setError] = useState('')
  const supported = typeof window !== 'undefined' && !!window.speechSynthesis && !!window.SpeechSynthesisUtterance
  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  const speak = useCallback(
    (text: string, rate = 0.88) => {
      const message = t(
        'Japansk röst saknas. Läs texten eller installera en japansk röst.',
        'Japanese voice unavailable. Use the text or install a Japanese voice.',
      )
      if (!supported) {
        setError(message)
        return
      }
      const engine = window.speechSynthesis
      engine.cancel()
      const voices = engine.getVoices()
      const voice = voices.find((v) => /^ja(-|_|$)/i.test(v.lang))
      if (voices.length && !voice) {
        setError(message)
        return
      }
      const audio = new SpeechSynthesisUtterance(text)
      if (voice) audio.voice = voice
      audio.lang = 'ja-JP'
      audio.rate = rate
      audio.onerror = (event) => {
        if (!['canceled', 'interrupted'].includes(event.error)) setError(message)
      }
      setError('')
      engine.speak(audio)
    },
    [supported],
  )
  return { speak, error, supported }
}

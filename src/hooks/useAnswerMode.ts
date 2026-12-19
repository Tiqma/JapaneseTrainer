import { useEffect, useState } from 'react'

export type AnswerMode = 'type' | 'choose'

/** Alt+1 focuses typed recall; Alt+2 switches to answer choices. */
export function useAnswerMode(locked: boolean) {
  const [mode, setMode] = useState<AnswerMode>('type')

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (event.isComposing || !event.altKey || locked || (event.key !== '1' && event.key !== '2')) return
      event.preventDefault()
      setMode(event.key === '1' ? 'type' : 'choose')
    }

    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [locked])

  return { mode, setMode }
}

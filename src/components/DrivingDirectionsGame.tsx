import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { drivingCommands, lessonById } from '../data/curriculum'
import {
  completeLesson,
  getLearnerProgress,
  getLessonPosition,
  recordAnswer,
  setLessonPosition,
  startLesson,
} from '../lib/learningProgress'

type DrivingAction = 'straight' | 'left' | 'right' | 'stop'

const actions: Array<{ id: DrivingAction; label: string; meaning: string; japanese: string; icon: string }> = [
  { id: 'straight', label: 'Kör rakt fram', meaning: 'köra rakt fram', japanese: 'まっすぐ', icon: '↑' },
  { id: 'left', label: 'Sväng vänster', meaning: 'svänga vänster', japanese: '左', icon: '←' },
  { id: 'right', label: 'Sväng höger', meaning: 'svänga höger', japanese: '右', icon: '→' },
  { id: 'stop', label: 'Stanna', meaning: 'stanna', japanese: '止まる', icon: '■' },
]

function speakJapanese(text: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const voice = new SpeechSynthesisUtterance(text)
  voice.lang = 'ja-JP'
  voice.rate = 0.82
  window.speechSynthesis.speak(voice)
}

export default function DrivingDirectionsGame() {
  const [step, setStep] = useState(() => getLessonPosition('n5-driving-game'))
  const [attempts, setAttempts] = useState(0)
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null)
  const [firstTryCount, setFirstTryCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const command = drivingCommands[step]
  const lesson = lessonById('n5-driving-game')

  useEffect(() => {
    startLesson('n5-driving-game', getLearnerProgress().lessons['n5-driving-game']?.position ?? 0)
  }, [])

  function chooseAction(action: DrivingAction) {
    if (result) return
    const isCorrect = action === command.action
    setAttempts((count) => count + 1)
    recordAnswer(lesson?.cards[step] ?? {
      id: `n5-driving-game-${command.id}`,
      skill: 'vocabulary',
      front: command.phrase,
      prompt: 'Vad ber passageraren dig att göra?',
      answer: command.action,
      explanation: command.meaning,
    }, isCorrect)
    if (isCorrect) {
      if (attempts === 0) setFirstTryCount((count) => count + 1)
      setResult('correct')
    } else {
      setResult('wrong')
    }
  }

  function continueRoute() {
    const earned = firstTryCount + Number(result === 'correct' && attempts === 1)
    if (step + 1 >= drivingCommands.length) {
      completeLesson('n5-driving-game', earned, drivingCommands.length)
      setFinished(true)
      return
    }
    const nextStep = step + 1
    setLessonPosition('n5-driving-game', nextStep)
    setStep(nextStep)
    setAttempts(0)
    setResult(null)
  }

  function retryInstruction() {
    setResult(null)
  }

  if (finished) {
    return (
      <main className="driving-page page-container">
        <Link className="back-link" to="/courses?area=vocabulary">← Till ordkurserna</Link>
        <section className="study-result">
          <span className="result-icon">🚗</span>
          <span className="eyebrow">BILRESAN · KLAR</span>
          <h1>Du hittade vägen.</h1>
          <p className="study-result-score">{firstTryCount}<span> / {drivingCommands.length} instruktioner rätt direkt</span></p>
          <p className="result-copy">Bra kört. De japanska instruktionerna hamnar också i din repetitionskö.</p>
          <div className="result-actions"><Link className="button button-primary" to="/courses?area=vocabulary">Till kurserna <span aria-hidden="true">→</span></Link><Link className="button button-quiet" to="/review">Repetera instruktioner</Link></div>
        </section>
      </main>
    )
  }

  return (
    <main className="driving-page page-container">
      <Link className="back-link" to="/courses?area=vocabulary">← Till ordkurserna</Link>
      <header className="driving-heading">
        <div><span className="eyebrow">ORD I VARDAGEN · BILRESAN · {step + 1}/{drivingCommands.length}</span><h1>Följ passagerarens instruktioner<span className="heading-dot">.</span></h1><p>Läs eller lyssna på japanska och välj vad du gör. Fel val är bara en omväg—försök igen.</p></div>
        <div className="driving-score"><strong>{firstTryCount}</strong><span>rätt direkt</span></div>
      </header>

      <section className="driving-game-card" aria-label="Körövning">
        <div className="route-map" aria-label={`Du är vid vägpunkt ${step + 1} av ${drivingCommands.length}`}>
          <div className="route-road"><span className="route-road-center" /></div>
          {drivingCommands.map((routeCommand, index) => <span key={routeCommand.id} className={`route-stop${index < step ? ' passed' : ''}${index === step ? ' current' : ''}`} style={{ left: `${8 + index * 16.8}%` }} aria-label={`Vägpunkt ${index + 1}${index < step ? ', passerad' : index === step ? ', aktuell' : ''}`}>
            <span className="route-stop-dot">{index < step ? '✓' : index + 1}</span>
          </span>)}
          <span className="route-car" style={{ left: `${8 + step * 16.8}%` }} aria-label="Bilen">🚗</span>
        </div>

        <div className="passenger-message">
          <span className="passenger-avatar" aria-hidden="true">人</span>
          <div className="passenger-speech"><span className="eyebrow">PASSAGERAREN SÄGER</span><strong lang="ja">{command.phrase}</strong><small>{command.romaji}</small></div>
          <button type="button" className="audio-button" onClick={() => speakJapanese(command.phrase)} aria-label="Lyssna på passagerarens instruktion">◖))) <span>Lyssna</span></button>
        </div>

        <p className="driving-question">Vad gör du?</p>
        <div className="driving-controls">
          {actions.map((action) => <button key={action.id} type="button" disabled={Boolean(result)} className={`driving-control${result === 'correct' && action.id === command.action ? ' right-choice' : ''}${result === 'wrong' && action.id === command.action ? ' reveal-choice' : ''}`} onClick={() => chooseAction(action.id)}>
            <span className="driving-control-icon" aria-hidden="true">{action.icon}</span><span className="driving-control-label">{action.label}</span><span className="driving-control-japanese" lang="ja">{action.japanese}</span>
          </button>)}
        </div>

        {result && <div className={result === 'correct' ? 'driving-feedback correct' : 'driving-feedback'} role="status" aria-live="polite">
          <strong>{result === 'correct' ? 'Precis! Bra körning.' : `Inte riktigt—passageraren ville att du skulle ${actions.find((action) => action.id === command.action)?.meaning}.`}</strong>
          <span lang="ja">{command.phrase}</span><small>{command.kana} · {command.romaji} · {command.meaning}</small>
        </div>}
        <footer className="driving-footer"><span>{step + 1} av {drivingCommands.length} väganvisningar</span>{result === 'wrong' && <button type="button" className="button button-quiet" onClick={retryInstruction}>Försök igen</button>}{result === 'correct' && <button type="button" className="button button-primary" onClick={continueRoute}>{step + 1 === drivingCommands.length ? 'Avsluta resan' : 'Fortsätt köra'} <span aria-hidden="true">→</span></button>}</footer>
      </section>
      <p className="driving-note">Tips: 右 (みぎ, migi) är höger och 左 (ひだり, hidari) är vänster. 曲がってください betyder “sväng, tack”.</p>
    </main>
  )
}

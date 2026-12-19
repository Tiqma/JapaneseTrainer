import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUp, CircleStop, Volume2 } from 'lucide-react'
import { drivingCommands, lessonById, type DrivingCommand } from '../data/curriculum'
import {
  completeLesson,
  getLearnerProgress,
  getLessonPosition,
  recordAnswer,
  setLessonPosition,
  startLesson,
} from '../lib/learningProgress'
import { t } from '../lib/language'
import { useSpeech } from '../hooks/useSpeech'

type Action = DrivingCommand['action']
const controls = [
  ['left', 'ArrowLeft', ArrowLeft, t('Vänster', 'Left')],
  ['straight', 'ArrowUp', ArrowUp, t('Rakt fram', 'Straight')],
  ['right', 'ArrowRight', ArrowRight, t('Höger', 'Right')],
  ['stop', 'ArrowDown', CircleStop, t('Stanna', 'Stop')],
] as const
const paths = {
  left: 'M273 278V190 Q273 153 232 153H30',
  right: 'M273 278V188 Q273 107 365 107H570',
  straight: 'M273 278V38',
  stop: 'M273 278V246',
}
const signs = ['駅', '学校', '病院', '公園', '銀行', '店']
const lessonId = 'n5-driving-game'

function Junction({ step, move }: { step: number; move: Action | null }) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <svg
      className="junction"
      viewBox="0 0 600 325"
      role="img"
      aria-label={t(
        'Bilen närmar sig en korsning i vänstertrafik.',
        'Approaching an intersection in left-hand traffic.',
      )}
    >
      <defs>
        <g id="tree">
          <circle cy="4" r="15" fill="#65916b" />
          <circle r="15" fill="#348863" />
          <circle cx="-4" cy="-4" r="10" fill="#6db67d" />
        </g>
        <g id="block">
          <rect x="-60" y="-30" width="120" height="67" rx="8" fill="#a88a71" />
          <rect x="-60" y="-33" width="120" height="61" rx="7" fill="#fff2d6" />
          <path d="M-60-20H60M-60 17H60" stroke="currentColor" strokeWidth="8" />
        </g>
      </defs>
      <path fill={step % 2 ? '#b3d6a0' : '#b8debd'} d="M0 0H600V325H0z" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={'translate(' + (i % 2 ? 460 : 140) + ' ' + (i < 2 ? 39 : 252) + ')'}>
          <use href="#block" color={['#e6845b', '#5986a1', '#7a75ac', '#dd9944'][(step + i) % 4]} />
          <text lang="ja" textAnchor="middle" y="6" fontSize="21" fill="#26403a">
            {signs[(step + i) % 6]}
          </text>
          <use href="#tree" x="-92" y="12" />
          <use href="#tree" x="85" y="-7" />
          <use href="#tree" x="103" y="14" />
        </g>
      ))}
      <path d="M0 130H600M300 0V325" stroke="#f4e8d0" strokeWidth="121" />
      <path d="M0 130H600M300 0V325" stroke="#495760" strokeWidth="102" />
      <path d="M0 130H244M356 130H600M300 0V72M300 188V325" strokeDasharray="17 12" stroke="#ffd681" strokeWidth="3" />
      <path d="M253 196H347M253 64H347M232 84V176M368 84V176" strokeDasharray="7 5" stroke="white" strokeWidth="15" />
      <path d="M250 213H297" stroke="white" strokeWidth="4" />
      {move && <path d={paths[move]} fill="none" stroke="#88efce" strokeWidth="4" strokeDasharray="6 6" />}
      <g transform={move ? undefined : 'translate(273 278) rotate(-90)'}>
        {move && (
          <animateMotion key={move} path={paths[move]} rotate="auto" dur={reduced ? '0.01s' : '1.1s'} fill="freeze" />
        )}
        <rect x="-25" y="-13" width="54" height="32" fill="#122936" opacity=".5" rx="9" />
        <rect x="-27" y="-16" width="54" height="32" rx="8" fill="#f35136" stroke="#b23120" strokeWidth="2" />
        <rect x="-16" y="-13" width="32" height="26" fill="#18384b" rx="6" />
        <path d="M8-11L15-9V9L8 11Z" fill="#91d8e6" />
        <rect x="-10" y="-12" width="17" height="24" fill="#ff7756" rx="3" />
        <path d="M24-11V-5M24 5V11" stroke="#fff4b1" strokeWidth="4" />
        <path d="M-25-11V-5M-25 5V11" stroke={move === 'stop' ? '#ffdead' : '#b22a29'} strokeWidth="4" />
      </g>
    </svg>
  )
}

export default function DrivingDirectionsGame() {
  const [step, setStep] = useState(() => getLessonPosition(lessonId))
  const [results, setResults] = useState(() => getLearnerProgress().lessons[lessonId]?.results ?? [])
  const [move, setMove] = useState<Action | null>(null)
  const [done, setDone] = useState(false)
  const [audioOnly, setAudioOnly] = useState(false)
  const [romaji, setRomaji] = useState(false)
  const [ready, setReady] = useState(false)
  const next = useRef<HTMLButtonElement>(null)
  const { speak, error, supported } = useSpeech()
  const command = drivingCommands[step]
  const right = move === command.action
  const score = results.filter(Boolean).length
  useEffect(() => {
    startLesson(lessonId, step)
  }, [step])
  useEffect(() => {
    if (move) {
      const timer = setTimeout(
        () => setReady(true),
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 10 : 1120,
      )
      return () => clearTimeout(timer)
    }
  }, [move])
  useEffect(() => {
    if (ready) next.current?.focus({ preventScroll: true })
  }, [ready])
  useEffect(() => {
    if (audioOnly) speak(command.kana)
  }, [speak, command.kana, audioOnly])
  function choose(action: Action) {
    if (move || done) return
    if (results[step] === undefined) {
      const correct = action === command.action
      recordAnswer(lessonById(lessonId)!.cards[step], correct, lessonId)
      setResults([...results.slice(0, step), correct])
    }
    setMove(action)
  }
  function advance() {
    if (!ready) return
    setReady(false)
    setMove(null)
    if (!right) return
    if (step === drivingCommands.length - 1) {
      completeLesson(lessonId, score, drivingCommands.length)
      setDone(true)
    } else {
      setLessonPosition(lessonId, step + 1)
      setStep(step + 1)
    }
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || done || e.repeat) return
      const control = controls.find((c) => c[1] === e.key)
      if (control) {
        e.preventDefault()
        choose(control[0])
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  if (done)
    return (
      <main className="page-container home">
        <section className="study-result">
          <h1>{t('Framme!', 'You’ve arrived!')}</h1>
          <p>
            {score} / {drivingCommands.length} {t('rätt direkt', 'correct on the first try')}
          </p>
          <div className="result-actions">
            <button
              className="button button-primary"
              onClick={() => {
                setDone(false)
                setResults([])
                setStep(0)
                startLesson(lessonId)
              }}
            >
              {t('Kör igen', 'Drive again')}
            </button>
            <Link to="/practice/driving-directions" className="button button-quiet">
              {t('Blanda instruktionerna', 'Shuffle instructions')}
            </Link>
          </div>
        </section>
      </main>
    )
  return (
    <main className="page-container home drive">
      <div className="line">
        <h1>{t('Kör genom stan', 'Drive through town')}</h1>
        <strong>
          {step + 1} / {drivingCommands.length}
        </strong>
      </div>
      <progress max={drivingCommands.length} value={step + Number(right)} aria-label={t('Sträcka', 'Route')} />
      <div className="line">
        <div aria-live="polite">
          <h2 lang="ja">{audioOnly && !error && !move ? '♪' : command.phrase}</h2>
          {(romaji || move) && <p>{command.romaji}</p>}
        </div>
        <button className="icon-btn" aria-label={t('Lyssna', 'Listen')} onClick={() => speak(command.kana)}>
          <Volume2 />
        </button>
      </div>
      <div className="tools">
        <label>
          <input type="checkbox" checked={romaji} onChange={() => setRomaji(!romaji)} /> Romaji
        </label>
        <label>
          <input type="checkbox" checked={audioOnly} disabled={!supported} onChange={() => setAudioOnly(!audioOnly)} />
          {t(' Ljud först', ' Audio first')}
        </label>
        {error}
      </div>
      <Junction key={step} step={step} move={move} />
      <div className="steer">
        {controls.map(([action, key, Icon, label]) => (
          <button
            key={key}
            aria-keyshortcuts={key}
            disabled={!!move}
            className={action === move ? (right ? 'hit' : 'miss') : ''}
            onClick={() => choose(action)}
          >
            <Icon />
            {label}
            {action === 'stop' ? ' ↓' : ''}
          </button>
        ))}
      </div>
      {move ? (
        <div className="line guidance" role="status">
          <div>
            <strong>{right ? t('Rätt väg!', 'Right way!') : t('Fel väg', 'Wrong way')}</strong>
            <p>{command.meaning}</p>
          </div>
          <button className="button button-primary" disabled={!ready} ref={next} onClick={advance}>
            {!right ? t('Försök igen', 'Retry') : step === 5 ? t('Avsluta', 'Finish') : t('Nästa', 'Next')}
          </button>
        </div>
      ) : (
        <p className="sub">
          {t(
            'Styr med piltangenterna eller knapparna. Bromsa med ↓.',
            'Steer with arrow keys or the buttons. Press ↓ to brake.',
          )}
        </p>
      )}
    </main>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import ReturnToMenu from '../components/ReturnToMenu'
import hiraganaData from '../data/hiragana.json'
import { useAnswerMode } from '../hooks/useAnswerMode'
import { isAcceptedAnswer } from '../lib/answerGrading'

type HiraganaItem = {
  char: string
  romaji: string
}

const hiraganaSet: HiraganaItem[] = hiraganaData

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export default function HiraganaTraining() {
  const [order, setOrder] = useState<HiraganaItem[]>(() => shuffle(hiraganaSet))
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [checked, setChecked] = useState(false)
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const answerInputRef = useRef<HTMLInputElement>(null)

  const current = order[index]
  const { mode: answerMode, setMode: setAnswerMode } = useAnswerMode(checked)
  const choices = useMemo(() => {
    const alternatives = shuffle(hiraganaSet.filter((item) => item.romaji !== current.romaji)).slice(0, 3)
    return shuffle([current, ...alternatives]).map((item) => item.romaji)
  }, [current])
  const aliases = current.char === 'を' ? ['o'] : current.char === 'ぢ' ? ['di', 'zi'] : []
  const isCorrect = checked && isAcceptedAnswer(answer, current.romaji, aliases)

  useEffect(() => {
    if (answerMode === 'type' && !checked) answerInputRef.current?.focus()
  }, [answerMode, checked, index])

  const handleCheck = () => {
    if (checked || !answer.trim()) return // förhindra tomt svar och dubbelklick
    setChecked(true)
    if (isAcceptedAnswer(answer, current.romaji, aliases)) {
      setCorrectCount((c) => c + 1)
    } else {
      setWrongCount((c) => c + 1)
    }
  }

  const handleNext = () => {
    if (index + 1 >= order.length) {
      const completed = Number(localStorage.getItem('kotoba-study-sessions') || 0)
      localStorage.setItem('kotoba-study-sessions', String(completed + 1))
      setFinished(true)
      return
    }
    setIndex((i) => i + 1)
    setAnswer('')
    setChecked(false)
  }

  const handleRestart = () => {
    setOrder(shuffle(hiraganaSet))
    setIndex(0)
    setAnswer('')
    setChecked(false)
    setCorrectCount(0)
    setWrongCount(0)
    setFinished(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (!checked) {
        handleCheck()
      } else {
        handleNext()
      }
    }
  }

  if (finished) {
    return (
      <div style={{ maxWidth: 360, margin: '4rem auto', fontFamily: 'sans-serif', textAlign: 'center' }}>
        <ReturnToMenu />
        <h1>Klart!</h1>
        <p>
          Du fick {correctCount} av {order.length} rätt ({wrongCount} fel).
        </p>
        <button onClick={handleRestart} style={{ padding: '0.5rem 1rem' }}>
          Kör igen
        </button>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 360, margin: '2rem auto', fontFamily: 'sans-serif', textAlign: 'center' }}>
      <ReturnToMenu />
      <h1>Öva hiragana</h1>
      <p style={{ color: '#888' }}>
        Tecken {index + 1} av {order.length} — {correctCount} rätt, {wrongCount} fel
      </p>

      <div style={{ fontSize: '5rem', margin: '1.5rem 0' }}>{current.char}</div>

      {!checked && <div className="lesson-answer-modes" role="group" aria-label="Välj svarssätt">
        <button aria-keyshortcuts="Alt+2" title="Tangentbordsgenväg: Alt+2" className={answerMode === 'choose' ? 'selected' : ''} onClick={() => setAnswerMode('choose')}>Välj svar <kbd>Alt+2</kbd></button>
        <button aria-keyshortcuts="Alt+1" title="Tangentbordsgenväg: Alt+1" className={answerMode === 'type' ? 'selected' : ''} onClick={() => setAnswerMode('type')}>Skriv själv <kbd>Alt+1</kbd></button>
      </div>}
      {answerMode === 'choose' ? <div className="lesson-answer-options">{choices.map((choice, choiceIndex) => <button key={`${choice}-${choiceIndex}`} disabled={checked} className={`${answer === choice ? 'selected' : ''}${checked && choice === current.romaji ? ' correct' : ''}${checked && answer === choice && !isCorrect ? ' incorrect' : ''}`} onClick={() => setAnswer(choice)} aria-pressed={answer === choice}>{choice}</button>)}</div> : <input
        ref={answerInputRef}
        type="text"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Skriv romaji..."
        autoFocus
        disabled={checked}
        style={{
          padding: '0.5rem',
          width: '100%',
          boxSizing: 'border-box',
          fontSize: '1.2rem',
          textAlign: 'center',
          border: checked
            ? `2px solid ${isCorrect ? 'green' : 'red'}`
            : '1px solid #ccc',
        }} />}

      {checked && !isCorrect && (
        <p style={{ color: 'red' }}>Rätt svar: {current.romaji}</p>
      )}
      {checked && isCorrect && <p style={{ color: 'green' }}>Rätt!</p>}

      <div style={{ marginTop: '1rem' }}>
        {!checked ? (
            <button onClick={handleCheck} disabled={!answer.trim()} style={{ padding: '0.5rem 1.5rem' }}>
            Kolla svar
          </button>
        ) : (
          <button onClick={handleNext} style={{ padding: '0.5rem 1.5rem' }}>
            Nästa
          </button>
        )}
      </div>
    </div>
  )
}
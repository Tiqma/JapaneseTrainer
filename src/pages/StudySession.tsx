import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { allLearningCards, lessonById, type LearningCard, type LearningSkill } from '../data/curriculum'
import { completeLesson, completeReviewSession, getDueCards, getLessonPosition, startLesson, setLessonPosition, recordAnswer } from '../lib/learningProgress'
import { useAnswerMode } from '../hooks/useAnswerMode'
import { isAcceptedAnswer } from '../lib/answerGrading'

const skillLabels: Record<LearningSkill, string> = {
  hiragana: 'HIRAGANA', katakana: 'KATAKANA', reading: 'LÄSNING', vocabulary: 'ORDFÖRRÅD', grammar: 'GRAMMATIK', verbs: 'VERB',
}

function getOptions(card: LearningCard, cardPool: LearningCard[]) {
  const sameLesson = cardPool
    .filter((entry) => entry.id !== card.id && entry.skill === card.skill && entry.answer !== card.answer)
    .map((entry) => entry.answer)
  const broaderPool = allLearningCards
    .filter((entry) => entry.id !== card.id && entry.skill === card.skill && entry.answer !== card.answer)
    .map((entry) => entry.answer)
  const alternatives = [...sameLesson, ...broaderPool]
  const unique = [...new Set(alternatives)]
  for (let index = unique.length - 1; index > 0; index -= 1) {
    const swap = (card.id.charCodeAt(index % card.id.length) + index * 13) % (index + 1)
    ;[unique[index], unique[swap]] = [unique[swap], unique[index]]
  }
  return [card.answer, ...unique.slice(0, 3)].sort((a, b) => a.localeCompare(b, 'ja'))
}

function speakJapanese(text: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ja-JP'
  utterance.rate = 0.82
  window.speechSynthesis.speak(utterance)
}

export default function StudySession({ review = false }: { review?: boolean }) {
  const { lessonId = '' } = useParams()
  const lesson = review ? undefined : lessonById(lessonId)
  const [cards] = useState<LearningCard[]>(() => review ? getDueCards(20) : lesson?.cards ?? [])
  const [index, setIndex] = useState(() => review ? 0 : getLessonPosition(lessonId))
  const [answer, setAnswer] = useState('')
  const [checked, setChecked] = useState(false)
  const { mode, setMode } = useAnswerMode(checked)
  const [correctCount, setCorrectCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const [audioFocus, setAudioFocus] = useState(false)
  const answerInputRef = useRef<HTMLInputElement>(null)
  const current = cards[index]
  const supportsSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window
  const options = useMemo(() => current ? getOptions(current, cards) : [], [current, cards])

  useEffect(() => {
    if (!review && lesson) startLesson(lesson.id, index)
  }, [lesson, review, index])
  useEffect(() => {
    if (audioFocus && current) speakJapanese(current.front)
  }, [audioFocus, current])
  useEffect(() => {
    if (mode === 'type' && !checked) answerInputRef.current?.focus()
  }, [mode, checked, index])

  if (!review && !lesson) {
    return <main className="study-page page-container"><Link className="back-link" to="/">← Till lärvägen</Link><section className="empty-study"><h1>Den lektionen finns inte ännu.</h1><p>Välj ett färdigt avsnitt i kursöversikten.</p><Link className="button button-primary" to="/">Visa färdiga lektioner</Link></section></main>
  }

  const progressLabel = `${Math.min(index + 1, cards.length)} / ${cards.length}`

  function checkAnswer() {
    if (!current || checked || !answer.trim()) return
    const isRight = isAcceptedAnswer(answer, current.answer, current.accepted)
    if (isRight) setCorrectCount((count) => count + 1)
    recordAnswer(current, isRight)
    setChecked(true)
  }

  function advance() {
    if (index + 1 < cards.length) {
      const nextIndex = index + 1
      if (!review && lesson) setLessonPosition(lesson.id, nextIndex)
      setIndex(nextIndex)
      setAnswer('')
      setChecked(false)
      return
    }
    if (review) completeReviewSession()
    else if (lesson) completeLesson(lesson.id, correctCount, cards.length)
    setFinished(true)
  }

  if (review && cards.length === 0) {
    return <main className="study-page page-container"><Link className="back-link" to="/">← Till kursöversikten</Link><section className="empty-study review-empty"><span className="empty-study-icon">✓</span><span className="eyebrow">REPETITION KLAR</span><h1>Allt i kapp.</h1><p>Inga kort väntar just nu. Kom tillbaka senare så du möter orden igen efter ett lagom mellanrum.</p><Link className="button button-primary" to="/">Till lärvägen <span aria-hidden="true">→</span></Link></section></main>
  }

  if (finished) {
    const percentage = cards.length ? Math.round(correctCount / cards.length * 100) : 0
    return <main className="study-page page-container"><Link className="back-link" to="/">← Till kursöversikten</Link><section className="study-result"><span className="result-icon">{percentage >= 80 ? '花' : '学'}</span><span className="eyebrow">{review ? 'DAGENS REPETITION' : 'LEKTION AVKLARAD'}</span><h1>{percentage >= 80 ? 'Snyggt jobbat.' : 'Bra träning.'}</h1><p className="study-result-score">{correctCount}<span> / {cards.length} rätt på första försöket</span></p><p className="result-copy">{percentage >= 80 ? 'Det du kunde kommer tillbaka senare med längre mellanrum. Fortsätt med nästa steg när du är redo.' : 'Det du missade hamnar i repetitionskön och kommer tillbaka snart. Att märka vad som är svårt är en del av lärandet.'}</p><div className="result-actions"><Link className="button button-primary" to="/">Fortsätt till kursen <span aria-hidden="true">→</span></Link>{!review && <Link className="button button-quiet" to="/review">Repetera nu</Link>}</div></section></main>
  }

  if (!current) return null

  return (
    <main className="study-page page-container">
      <Link className="back-link" to="/">← Till kursöversikten</Link>
      <section className="study-card">
        <div className="study-topline"><span>{review ? 'SMART REPETITION' : lesson?.unit.toLocaleUpperCase()}</span><span>KORT {progressLabel}</span></div>
        <div className="progress-track" role="progressbar" aria-label="Framsteg i lektionen" aria-valuemin={0} aria-valuemax={cards.length} aria-valuenow={index + 1} aria-valuetext={`Kort ${index + 1} av ${cards.length}`}><span style={{ width: `${((index + 1) / cards.length) * 100}%` }} /></div>
        {!review && lesson && <div className="lesson-intro"><span className="eyebrow">{lesson.level} · {lesson.minutes} MIN</span><h1>{lesson.title}</h1><p>{lesson.summary}</p><div className="lesson-objective"><strong>MÅL</strong><span>{lesson.objective}</span></div></div>}
        <div className="study-question">
          <div className="study-question-meta"><span className="question-skill">{skillLabels[current.skill]}</span><span className="study-direction">{audioFocus ? 'Lyssna utan att titta och svara från minnet.' : current.prompt}</span></div>
          <div className="study-front-row">{audioFocus ? <span className="audio-prompt">Lyssna noga.</span> : <h2 lang="ja">{current.front}</h2>}<button className="audio-button" disabled={!supportsSpeech} onClick={() => speakJapanese(current.front)} aria-label="Spela japanskt uttal igen" title="Spela japanskt uttal igen">◖))) <span>Spela igen</span></button></div>
          <div className="listening-control"><button disabled={!supportsSpeech} className={audioFocus ? 'listening-toggle active' : 'listening-toggle'} onClick={() => setAudioFocus((value) => !value)}>{audioFocus ? 'Avsluta ljudfokus' : 'Öva med ljud först'} <span aria-hidden="true">{audioFocus ? '✓' : '♫'}</span></button><span>Syntetiskt japanskt tal · rösten beror på din enhet</span></div>
          <div className="answer-mode" role="group" aria-label="Välj hur du vill svara"><button aria-keyshortcuts="Alt+2" title="Tangentbordsgenväg: Alt+2" disabled={checked} className={mode === 'choose' ? 'mode-button active' : 'mode-button'} onClick={() => setMode('choose')}>Välj svar <kbd>Alt+2</kbd></button><button aria-keyshortcuts="Alt+1" title="Tangentbordsgenväg: Alt+1" disabled={checked} className={mode === 'type' ? 'mode-button active' : 'mode-button'} onClick={() => setMode('type')}>Skriv själv <kbd>Alt+1</kbd></button><span className="answer-default-hint">Skriv själv är standard</span></div>
          {mode === 'choose' ? <div className="answer-options">{options.map((option, optionIndex) => <button key={`${option}-${optionIndex}`} disabled={checked} className={`answer-option${answer === option ? ' answer-selected' : ''}${checked && option === current.answer ? ' answer-correct' : ''}${checked && answer === option && answer !== current.answer ? ' answer-wrong' : ''}`} onClick={() => setAnswer(option)} aria-pressed={answer === option}><span className="option-key">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span><span className="option-check">{answer === option ? '✓' : ''}</span></button>)}</div> : <label className="answer-input-label">Ditt svar<input ref={answerInputRef} autoComplete="off" lang={current.skill === 'vocabulary' || current.skill === 'grammar' || current.skill === 'verbs' ? 'sv' : 'ja-Latn'} value={answer} disabled={checked} onChange={(event) => setAnswer(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) { if (checked) advance(); else checkAnswer() } }} placeholder="Skriv ditt svar här…" /></label>}
          {checked && <div role="status" aria-live="polite" className={`answer-feedback ${isAcceptedAnswer(answer, current.answer, current.accepted) ? 'feedback-correct' : 'feedback-wrong'}`}><strong>{isAcceptedAnswer(answer, current.answer, current.accepted) ? 'Rätt.' : `Rätt svar: ${current.answer}.`}</strong><span>{current.explanation}</span></div>}
          <div className="question-footer"><span>En kort minnesövning i taget.</span>{checked ? <button className="button button-primary" onClick={advance}>{index + 1 === cards.length ? 'Avsluta passet' : 'Nästa kort'} <span aria-hidden="true">→</span></button> : <button className="button button-primary" disabled={!answer.trim()} onClick={checkAnswer}>Kolla svar <span aria-hidden="true">→</span></button>}</div>
        </div>
      </section>
    </main>
  )
}

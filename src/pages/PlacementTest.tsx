import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { LearningSkill } from '../data/curriculum'
import { useAnswerMode } from '../hooks/useAnswerMode'
import { getNextLesson } from '../lib/learningProgress'
import { isAcceptedAnswer } from '../lib/answerGrading'

type Question = { category: LearningSkill; lessonId: string; skill: string; prompt: string; detail: string; answer: string; accepted: string[]; choices: string[] }

const questions: Question[] = [
  { category: 'hiragana', lessonId: 'hira-vowels', skill: 'HIRAGANA · LJUD', prompt: 'あ', detail: 'Vilket ljud har tecknet?', answer: 'a', accepted: ['a'], choices: ['a', 'i', 'u', 'e'] },
  { category: 'hiragana', lessonId: 'hira-n', skill: 'HIRAGANA · LJUD', prompt: 'ぬ', detail: 'Vilket ljud har tecknet?', answer: 'nu', accepted: ['nu'], choices: ['ne', 'nu', 'no', 'na'] },
  { category: 'katakana', lessonId: 'kata-stn', skill: 'KATAKANA · LJUD', prompt: 'シ', detail: 'Vilket ljud har katakanatecknet?', answer: 'shi', accepted: ['shi', 'si'], choices: ['shi', 'tsu', 'so', 'chi'] },
  { category: 'vocabulary', lessonId: 'n5-verbs', skill: 'ORD · BETYDELSE', prompt: '食べる', detail: 'Vad betyder verbet?', answer: 'äta', accepted: ['äta', 'ata'], choices: ['äta', 'dricka', 'gå', 'skriva'] },
  { category: 'reading', lessonId: 'hira-reading', skill: 'LÄSNING · LJUD', prompt: 'きって', detail: 'Skriv uttalet med romaji.', answer: 'kitte', accepted: ['kitte'], choices: ['kitte', 'kite', 'kitta', 'kiete'] },
  { category: 'grammar', lessonId: 'n5-particles-1', skill: 'GRAMMATIK · PARTIKLAR', prompt: 'わたしは学生です。', detail: 'Vad visar は i den här meningen?', answer: 'ämne', accepted: ['ämne', 'amne', 'topic'], choices: ['ämne', 'objekt', 'plats', 'dåtid'] },
  { category: 'grammar', lessonId: 'n5-copula', skill: 'GRAMMATIK · FRÅGOR', prompt: '学生ですか。', detail: 'Vad gör meningen till en fråga?', answer: 'か', accepted: ['か', 'ka'], choices: ['か', 'は', 'を', 'の'] },
  { category: 'verbs', lessonId: 'n5-verb-forms', skill: 'VERB · TE-FORM', prompt: '飲む → ?', detail: 'Skriv eller välj te-formen av “dricka”.', answer: 'のんで', accepted: ['のんで', 'nonde'], choices: ['のんで', 'のみて', 'のむて', 'のんだ'] },
  { category: 'verbs', lessonId: 'n5-verb-forms', skill: 'VERB · NAI-FORM', prompt: '行く → ?', detail: 'Vilken form betyder “går/åker inte”?', answer: 'いかない', accepted: ['いかない', 'ikanai'], choices: ['いかない', 'いって', 'いった', 'いきない'] },
  { category: 'verbs', lessonId: 'n5-verb-forms', skill: 'VERB · TA-FORM', prompt: '書く → ?', detail: 'Skriv eller välj ta-formen av “skriva”.', answer: 'かいた', accepted: ['かいた', 'kaita'], choices: ['かいた', 'かって', 'かきた', 'かかない'] },
]

const skillNames: Record<LearningSkill, string> = {
  hiragana: 'hiragana', katakana: 'katakana', reading: 'läsning', vocabulary: 'ord', grammar: 'grammatik', verbs: 'verb',
}

export default function PlacementTest() {
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [checked, setChecked] = useState(false)
  const { mode, setMode } = useAnswerMode(checked)
  const answerInputRef = useRef<HTMLInputElement>(null)
  const [score, setScore] = useState(0)
  const [skillScores, setSkillScores] = useState<Record<LearningSkill, { correct: number; total: number }>>({
    hiragana: { correct: 0, total: 0 }, katakana: { correct: 0, total: 0 }, reading: { correct: 0, total: 0 }, vocabulary: { correct: 0, total: 0 }, grammar: { correct: 0, total: 0 }, verbs: { correct: 0, total: 0 },
  })
  const [outcomes, setOutcomes] = useState<Array<boolean | null>>(() => questions.map(() => null))
  const [finished, setFinished] = useState(false)
  const question = questions[index]
  const correct = checked && isAcceptedAnswer(answer, question.answer, question.accepted)
  const level = score <= 3 ? 'Bygg grunden' : score <= 6 ? 'Stärk din bas' : 'Redo att utmanas'
  const firstMissedIndex = outcomes.findIndex((outcome) => outcome === false)
  const recommendedLesson = firstMissedIndex >= 0 ? questions[firstMissedIndex].lessonId : getNextLesson().id
  const recommendedSkill = firstMissedIndex >= 0 ? questions[firstMissedIndex].category : null

  useEffect(() => {
    if (mode === 'type' && !checked) answerInputRef.current?.focus()
  }, [mode, checked, index])

  function submitAnswer() {
    if (checked || !answer.trim()) return
    const isRight = isAcceptedAnswer(answer, question.answer, question.accepted)
    if (isRight) setScore((current) => current + 1)
    setOutcomes((current) => current.map((value, questionIndex) => questionIndex === index ? isRight : value))
    setSkillScores((current) => ({
      ...current,
      [question.category]: { correct: current[question.category].correct + Number(isRight), total: current[question.category].total + 1 },
    }))
    setChecked(true)
  }

  function nextQuestion() {
    if (index + 1 === questions.length) {
      const finalScore = score
      const recommendation = finalScore <= 3 ? 'Bygg grunden' : finalScore <= 6 ? 'Stärk din bas' : 'Redo att utmanas'
      try {
        localStorage.setItem('kotoba-placement', JSON.stringify({ score: finalScore, total: questions.length, level: recommendation, focusLesson: recommendedLesson, skillScores, date: new Date().toISOString() }))
      } catch {
        // The recommendation remains visible this session if storage is unavailable.
      }
      setFinished(true)
      return
    }
    setIndex((current) => current + 1)
    setAnswer('')
    setChecked(false)
  }

  function restart() {
    setIndex(0)
    setAnswer('')
    setChecked(false)
    setScore(0)
    setOutcomes(questions.map(() => null))
    setSkillScores({ hiragana: { correct: 0, total: 0 }, katakana: { correct: 0, total: 0 }, reading: { correct: 0, total: 0 }, vocabulary: { correct: 0, total: 0 }, grammar: { correct: 0, total: 0 }, verbs: { correct: 0, total: 0 } })
    setFinished(false)
  }

  if (finished) {
    return (
      <main className="placement-page page-container">
        <Link className="back-link" to="/">← Till kursöversikten</Link>
        <section className="result-card">
          <span className="result-icon">学</span><span className="eyebrow">DIN NIVEAUBILD</span>
          <h1>{level}<span className="heading-dot">.</span></h1>
          <p className="result-score">{score} <span>/ {questions.length} rätt</span></p>
          <p className="result-copy">Det här är en liten ögonblicksbild, inte en officiell JLPT-nivå. {recommendedSkill ? `Börja gärna med ${skillNames[recommendedSkill]} som du missade i den här check-in:en.` : 'Du klarade frågorna i den här korta check-in:en; fortsätt med nästa lektion i grundbanan.'} Resultatet är begränsat och kan inte mäta allt du kan.</p>
          <div className="placement-skill-results">{(Object.keys(skillNames) as LearningSkill[]).filter((skill) => skillScores[skill].total > 0).map((skill) => <span key={skill}>{skillNames[skill]} <strong>{skillScores[skill].correct}/{skillScores[skill].total}</strong></span>)}</div>
          <div className="result-actions"><Link className="button button-primary" to={`/learn/${recommendedLesson}`}>{recommendedSkill ? `Öva ${skillNames[recommendedSkill]}` : 'Fortsätt kursen'} <span aria-hidden="true">→</span></Link><button className="button button-quiet" onClick={restart}>Gör om nivåcheck</button></div>
        </section>
      </main>
    )
  }

  return (
    <main className="placement-page page-container">
      <Link className="back-link" to="/">← Till kursöversikten</Link>
      <div className="assessment-layout">
        <aside className="assessment-aside"><span className="eyebrow">DIN PERSONLIGA START</span><h1>En liten check-in.<br /><em>En bättre start.</em></h1><p>Vi tittar på några olika delar av japanskan så du får en rekommendation som känns lagom utmanande.</p><div className="assessment-promise"><span>✓</span> Inga betyg eller tidspress</div><div className="assessment-promise"><span>✓</span> Du kan skriva eller välja</div><div className="assessment-promise"><span>✓</span> Du kan ändra nivå senare</div><div className="aside-japanese" aria-hidden="true">あなたのペースで</div></aside>
        <section className="question-card">
          <div className="question-progress" aria-live="polite"><span>FRÅGA {String(index + 1).padStart(2, '0')} <span className="progress-muted">/ {String(questions.length).padStart(2, '0')}</span></span><span>{score} rätt hittills</span></div>
          <div className="progress-track" role="progressbar" aria-label="Framsteg i nivåchecken" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={index + 1} aria-valuetext={`Fråga ${index + 1} av ${questions.length}`}><span style={{ width: `${((index + 1) / questions.length) * 100}%` }} /></div>
          <span className="question-skill">{question.skill}</span><h2>{question.prompt}</h2><p className="question-detail">{question.detail}</p>
          <div className="answer-mode" role="group" aria-label="Välj hur du vill svara">
            <button aria-keyshortcuts="Alt+2" title="Tangentbordsgenväg: Alt+2" disabled={checked} className={mode === 'choose' ? 'mode-button active' : 'mode-button'} onClick={() => setMode('choose')}>Välj svar <kbd>Alt+2</kbd></button>
            <button aria-keyshortcuts="Alt+1" title="Tangentbordsgenväg: Alt+1" disabled={checked} className={mode === 'type' ? 'mode-button active' : 'mode-button'} onClick={() => setMode('type')}>Skriv själv <kbd>Alt+1</kbd></button>
          </div>
          {mode === 'choose' ? (
            <div className="answer-options">{question.choices.map((choice, choiceIndex) => <button key={choice} disabled={checked} className={`answer-option${checked && isAcceptedAnswer(choice, question.answer, question.accepted) ? ' answer-correct' : ''}${checked && answer === choice && !correct ? ' answer-wrong' : ''}`} onClick={() => setAnswer(choice)} aria-pressed={answer === choice}><span className="option-key">{String.fromCharCode(65 + choiceIndex)}</span><span>{choice}</span><span className="option-check">{answer === choice ? '✓' : ''}</span></button>)}</div>
          ) : (
            <label className="answer-input-label">Ditt svar<input ref={answerInputRef} type="text" value={answer} disabled={checked} onChange={(event) => setAnswer(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) { if (checked) nextQuestion(); else submitAnswer() } }} placeholder="Skriv ditt svar här…" /></label>
          )}
          {checked && <div role="status" aria-live="polite" className={correct ? 'answer-feedback feedback-correct' : 'answer-feedback feedback-wrong'}>{correct ? 'Precis rätt! Bra jobbat.' : <>Inte riktigt — rätt svar är <strong>{question.answer}</strong>.</>}</div>}
          <div className="question-footer"><span>Du kan alltid ändra din lärväg.</span>{checked ? <button className="button button-primary" onClick={nextQuestion}>{index + 1 === questions.length ? 'Se min rekommendation' : 'Nästa fråga'} <span aria-hidden="true">→</span></button> : <button className="button button-primary" disabled={!answer.trim()} onClick={submitAnswer}>Kolla svar <span aria-hidden="true">→</span></button>}</div>
        </section>
      </div>
    </main>
  )
}
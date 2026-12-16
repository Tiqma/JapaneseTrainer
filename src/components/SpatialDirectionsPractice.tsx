import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { lessonById, spatialTerms } from '../data/curriculum'
import { isAcceptedAnswer } from '../lib/answerGrading'
import { completeLesson, getLearnerProgress, getLessonPosition, recordAnswer, setLessonPosition, startLesson } from '../lib/learningProgress'

function speakJapanese(text: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const voice = new SpeechSynthesisUtterance(text)
  voice.lang = 'ja-JP'
  voice.rate = 0.82
  window.speechSynthesis.speak(voice)
}

function DirectionScene({ termId }: { termId: string }) {
  const objectPosition = termId === 'above' ? 'above' : termId === 'below' ? 'below' : termId === 'right' ? 'right' : termId === 'left' ? 'left' : termId === 'in-front' ? 'front' : termId === 'behind' ? 'behind' : termId === 'inside' ? 'inside' : termId === 'outside' ? 'outside' : termId === 'between' ? 'between' : 'beside'
  return (
    <div className={`direction-scene scene-${objectPosition}`} aria-label="Bilden visar var det lilla föremålet finns i förhållande till det stora föremålet">
      <div className="scene-ground" />
      {objectPosition === 'between' && <div className="scene-object scene-object-second">●</div>}
      {objectPosition === 'behind' && <div className="scene-object scene-object-behind">●</div>}
      {objectPosition === 'inside' && <div className="scene-container"><span>▱</span><div className="scene-object">●</div></div>}
      {objectPosition === 'outside' && <div className="scene-container"><span>▱</span></div>}
      {objectPosition !== 'inside' && objectPosition !== 'outside' && objectPosition !== 'between' && <div className="scene-object">●</div>}
      <div className="scene-reference">■</div>
      {objectPosition === 'between' && <div className="scene-object scene-object-third">●</div>}
      {objectPosition === 'behind' && <div className="scene-object scene-object-front">●</div>}
    </div>
  )
}

export default function SpatialDirectionsPractice() {
  const [index, setIndex] = useState(() => getLessonPosition('n5-directions'))
  const [answer, setAnswer] = useState('')
  const [checked, setChecked] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [finished, setFinished] = useState(false)
  const term = spatialTerms[index]
  const lesson = lessonById('n5-directions')

  useEffect(() => {
    startLesson('n5-directions', getLearnerProgress().lessons['n5-directions']?.position ?? 0)
  }, [])

  function checkAnswer() {
    if (checked || !answer.trim()) return
    const isRight = isAcceptedAnswer(answer, term.example)
    if (isRight) setCorrect((value) => value + 1)
    const card = lesson?.cards[index]
    if (card) recordAnswer(card, isRight)
    setChecked(true)
  }

  function next() {
    if (index + 1 >= spatialTerms.length) {
      completeLesson('n5-directions', correct + Number(isAcceptedAnswer(answer, term.example)), spatialTerms.length)
      setFinished(true)
      return
    }
    setLessonPosition('n5-directions', index + 1)
    setIndex((value) => value + 1)
    setAnswer('')
    setChecked(false)
  }

  if (finished) {
    return <main className="directions-page page-container"><Link className="back-link" to="/courses?area=vocabulary">← Till ordkurserna</Link><section className="study-result"><span className="result-icon">道</span><span className="eyebrow">LÄGESORD · KLART</span><h1>Bra riktning.</h1><p className="study-result-score">{correct}<span> / {spatialTerms.length} meningar rätt på första försöket</span></p><p className="result-copy">Fortsätt gärna med en annan kurs eller repetera de meningar som kändes svåra.</p><div className="result-actions"><Link className="button button-primary" to="/courses?area=vocabulary">Till kurserna <span aria-hidden="true">→</span></Link><Link className="button button-quiet" to="/review">Repetera kort</Link></div></section></main>
  }

  return (
    <main className="directions-page page-container">
      <Link className="back-link" to="/courses?area=vocabulary">← Till ordkurserna</Link>
      <section className="interactive-lesson-heading"><div><span className="eyebrow">ORD I VARDAGEN · LÄGESORD · {index + 1}/{spatialTerms.length}</span><h1>Förklara var något finns<span className="heading-dot">.</span></h1><p>Studera platsen, använd lägesordet och skriv en hel japansk mening.</p></div></section>
      <Link className="driving-entry-card" to="/learn/n5-driving-game"><span className="driving-entry-icon" aria-hidden="true">🚗</span><span><strong>Vill du öva riktningar i en bil?</strong><small>Följ passagerarens japanska instruktioner i en kort körlek.</small></span><span aria-hidden="true">→</span></Link>
      <section className="directions-practice" aria-labelledby="directions-practice-title">
      <div className="directions-practice-heading">
        <div><span className="eyebrow">BESKRIV EN PLATS</span><h2 id="directions-practice-title">Var ligger det?</h2><p>Studera bilden, försök skriva en hel mening på japanska och visa sedan exemplet.</p></div>
        <span className="direction-counter">{index + 1} / {spatialTerms.length} · {correct} rätt</span>
      </div>
      <div className="directions-prompt">
        <DirectionScene termId={term.id} />
        <div className="directions-target">
          <span className="eyebrow">SITUATION</span>
          <p>{term.exampleMeaning}</p>
          <span className="direction-hint">Lägesord: <strong lang="ja">{term.kanji}（{term.kana}）</strong> · {term.romaji}</span>
        </div>
      </div>
      <label className="directions-answer">Din mening på japanska<textarea rows={2} lang="ja" value={answer} disabled={checked} onChange={(event) => setAnswer(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); checkAnswer() } }} placeholder="Skriv exempelvis: 本は机の上にあります。" /></label>
      {checked && <div className={isAcceptedAnswer(answer, term.example) ? 'directions-feedback correct' : 'directions-feedback'} role="status" aria-live="polite"><div><strong>{isAcceptedAnswer(answer, term.example) ? 'Snyggt formulerat.' : 'Jämför med exemplet:'}</strong><span lang="ja">{term.example}</span><small>{term.exampleRomaji} · {term.exampleMeaning}</small></div><button type="button" className="audio-button" onClick={() => speakJapanese(term.example)}>◖))) <span>Lyssna</span></button></div>}
      <div className="directions-actions">{checked ? <button className="button button-primary" onClick={next}>{index + 1 === spatialTerms.length ? 'Avsluta lektionen' : 'Nästa plats'} <span aria-hidden="true">→</span></button> : <button className="button button-primary" disabled={!answer.trim()} onClick={checkAnswer}>Visa exempel <span aria-hidden="true">→</span></button>}</div>
      </section>
    </main>
  )
}

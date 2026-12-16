import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { courseAreas } from '../data/courseAreas'
import { lessons } from '../data/curriculum'
import {
  getCompletedLessons,
  getDueCount,
  getLearnerProgress,
  getNextLesson,
  restoreProgressBackup,
  type LearnerProgress,
} from '../lib/learningProgress'

function dayGreeting() {
  const hour = new Date().getHours()
  return hour < 11 ? 'God morgon' : hour < 17 ? 'God dag' : 'God kväll'
}

function ProgressBackup() {
  const fileInput = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')

  function downloadBackup() {
    const file = new Blob([JSON.stringify(getLearnerProgress(), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = `kotoba-progress-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage('Säkerhetskopian är nedladdad.')
  }

  async function importBackup(file?: File) {
    if (!file || !window.confirm('Importen ersätter kursframstegen i den här webbläsaren. Fortsätta?')) return
    if (restoreProgressBackup(await file.text())) window.location.reload()
    else setMessage('Filen kunde inte läsas som en giltig Kotoba-säkerhetskopia.')
  }

  return (
    <details className="progress-backup">
      <summary><span className="eyebrow">Säkerhetskopiera eller flytta dina framsteg</span></summary>
      <div className="progress-backup-body">
        <p>Framsteg sparas i den här webbläsaren. Exportera en kopia om du vill säkra den eller flytta till en annan enhet.</p>
        {message && <small role="status">{message}</small>}
        <div className="backup-actions">
          <button className="button button-quiet" onClick={downloadBackup}>Ladda ner framsteg</button>
          <button className="button button-quiet" onClick={() => fileInput.current?.click()}>Återställ från fil</button>
          <input ref={fileInput} className="visually-hidden" type="file" accept="application/json,.json" onChange={(event) => { void importBackup(event.target.files?.[0]); event.currentTarget.value = '' }} />
        </div>
      </div>
    </details>
  )
}

function AreaCard({ area, progress }: { area: typeof courseAreas[number]; progress: LearnerProgress }) {
  const areaLessons = lessons.filter((lesson) => lesson.unit.startsWith(area.unitPrefix))
  const completed = areaLessons.filter((lesson) => progress.lessons[lesson.id]?.completedAt).length
  const percent = areaLessons.length ? Math.round(completed / areaLessons.length * 100) : 0

  return (
    <Link to={`/courses?area=${area.id}`} className={`home-area-card ${area.tone}`}>
      <div className="home-area-top"><span className="home-area-symbol" aria-hidden="true">{area.symbol}</span><span className="path-arrow" aria-hidden="true">↗</span></div>
      <span className="path-level">{area.subtitle.toLocaleUpperCase()}</span>
      <h3>{area.title}</h3>
      <p>{area.description}</p>
      <div className="home-area-progress">
        <div className="skill-progress" role="progressbar" aria-label={`${area.shortTitle}: ${completed} av ${areaLessons.length} lektioner klara`} aria-valuemin={0} aria-valuemax={areaLessons.length} aria-valuenow={completed}><span style={{ width: `${percent}%` }} /></div>
        <small>{completed} / {areaLessons.length} lektioner</small>
      </div>
      <span className="path-card-bottom"><span>Öppna kurs</span><span aria-hidden="true">→</span></span>
    </Link>
  )
}

export default function CourseDashboard() {
  const progress = getLearnerProgress()
  const nextLesson = getNextLesson()
  const completed = getCompletedLessons()
  const dueCount = getDueCount()
  const sessions = progress.sessions
  const allDone = completed === lessons.length

  return (
    <main className="dashboard page-container">
      <section className="welcome-row">
        <div>
          <span className="eyebrow">DIN JAPANSKA, DITT TEMPO</span>
          <h1>{dayGreeting()}<span className="heading-dot">.</span></h1>
          <p className="welcome-copy">Små, fokuserade pass. Välj ett område eller fortsätt där du slutade.</p>
        </div>
        <div className="daily-note"><span className="note-sun">✳</span><span><strong>Studievana · {progress.streakDays} {progress.streakDays === 1 ? 'dag' : 'dagar'}</strong><small>{progress.streakDays ? 'Fortsätt hålla rytmen.' : 'Ett kort pass räcker för att börja.'}</small></span></div>
      </section>

      <section className="hero-panel dashboard-hero">
        <div className="hero-copy">
          <span className="hero-kicker"><span className="live-dot" /> {allDone ? 'GRUNDKURS GENOMFÖRD' : progress.currentLessonId ? 'FORTSÄTT DÄR DU SLUTADE' : 'DIN NÄSTA LILLA SEGER'}</span>
          <h2>{allDone ? 'Du har byggt en fin grund.' : nextLesson.title}</h2>
          <p>{allDone ? 'Grundbanan är genomgången. Repetera det du lärt dig eller välj ett område att fortsätta utforska.' : nextLesson.objective}</p>
          <div className="hero-actions">
            <Link className="button button-light" to={allDone ? '/review' : `/learn/${nextLesson.id}`}>
              {allDone ? 'Starta repetition' : progress.currentLessonId || completed ? 'Fortsätt kursen' : 'Börja kursen'} <span aria-hidden="true">→</span>
            </Link>
            <span className="time-hint">{allDone ? `${dueCount} kort väntar` : `${nextLesson.minutes} min · ${nextLesson.cards.length} kort`}</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><span className="art-kanji">学</span><span className="art-caption">MANABU<br />att lära sig</span><span className="art-spark spark-one">✳</span><span className="art-spark spark-two">✦</span></div>
      </section>

      <section className="snapshot-row" aria-label="Din översikt">
        <div className="snapshot-card"><span className="snapshot-icon">◫</span><span className="snapshot-label">LEKTIONER KLARA</span><strong>{completed}<span className="snapshot-total"> / {lessons.length}</span></strong><small>Grundkursens framsteg</small></div>
        <div className="snapshot-card"><span className="snapshot-icon">↻</span><span className="snapshot-label">REPETITION</span><strong>{dueCount}</strong><small>{dueCount ? 'Kort att träna idag' : 'Inga kort väntar just nu'}</small></div>
        <div className="snapshot-card"><span className="snapshot-icon">✳</span><span className="snapshot-label">STUDIEPASS</span><strong>{sessions}</strong><small>{progress.streakDays} {progress.streakDays === 1 ? 'dag' : 'dagar'} studievana</small></div>
      </section>

      <section className="review-panel">
        <div className="review-emblem">復</div>
        <div className="review-description"><span className="eyebrow">SMART REPETITION</span><h2>Kom ihåg det du lär dig.</h2><p>Korta minnesövningar tar tillbaka ord och tecken när det är dags att repetera.</p></div>
        <Link className="button button-primary" to="/review">{dueCount ? `Repetera ${Math.min(dueCount, 20)} kort` : 'Öppna repetitionskön'} <span aria-hidden="true">→</span></Link>
      </section>

      <section className="home-courses" aria-labelledby="home-courses-title">
        <div className="section-heading">
          <div><span className="eyebrow">FYRA TYDLIGA LÄRVÄGAR</span><h2 id="home-courses-title">Vad vill du öva?</h2></div>
          <Link className="text-link" to="/courses">Visa alla kurser <span aria-hidden="true">→</span></Link>
        </div>
        <div className="home-area-grid">
          {courseAreas.map((area) => <AreaCard key={area.id} area={area} progress={progress} />)}
        </div>
      </section>

      <section className="home-utilities">
        <Link className="utility-link" to="/dictionary"><span className="utility-symbol">言</span><span><strong>Ord &amp; kanji</strong><small>Sök bland kursens ord och betydelser</small></span><span aria-hidden="true">→</span></Link>
        <Link className="utility-link" to="/placement"><span className="utility-symbol">⌖</span><span><strong>Nivåcheck</strong><small>Få ett förslag på var du kan börja</small></span><span aria-hidden="true">→</span></Link>
      </section>

      <ProgressBackup />
    </main>
  )
}

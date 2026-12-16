import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { courseAreas, type CourseAreaId } from '../data/courseAreas'
import { lessons } from '../data/curriculum'
import { getLearnerProgress } from '../lib/learningProgress'

function isCourseAreaId(value: string | null): value is CourseAreaId {
  return courseAreas.some((area) => area.id === value)
}

function CourseUnitList({ areaLessons, progress }: { areaLessons: typeof lessons; progress: ReturnType<typeof getLearnerProgress> }) {
  const units = [...new Set(areaLessons.map((lesson) => lesson.unit))]
  const [openUnit, setOpenUnit] = useState<string | null>(units[0] ?? null)

  return (
    <section className="catalog-lessons" aria-label="Lektioner i kursområdet">
      {units.map((unit, unitIndex) => {
        const unitLessons = areaLessons.filter((lesson) => lesson.unit === unit)
        const completed = unitLessons.filter((lesson) => progress.lessons[lesson.id]?.completedAt).length
        const expanded = openUnit === unit
        const panelId = `course-unit-panel-${unitIndex}`
        return (
          <section className="catalog-unit" key={unit}>
            <button type="button" className={`catalog-unit-toggle${expanded ? ' expanded' : ''}`} aria-expanded={expanded} aria-controls={panelId} onClick={() => setOpenUnit(expanded ? null : unit)}>
              <span className="catalog-unit-title"><strong>{unit}</strong><small>{completed}/{unitLessons.length} klara</small></span>
              <span className="catalog-unit-count">{unitLessons.length} {unitLessons.length === 1 ? 'lektion' : 'lektioner'}</span>
              <span className="catalog-unit-chevron" aria-hidden="true">{expanded ? '−' : '+'}</span>
            </button>
            {expanded && <div className="catalog-lesson-list" id={panelId}>
              {unitLessons.map((lesson, index) => {
                const state = progress.lessons[lesson.id]
                const done = Boolean(state?.completedAt)
                const inProgress = progress.currentLessonId === lesson.id
                return (
                  <Link key={lesson.id} to={`/learn/${lesson.id}`} className={`catalog-lesson-row${done ? ' done' : ''}${inProgress ? ' in-progress' : ''}`}>
                    <span className="catalog-lesson-state" aria-hidden="true">{done ? '✓' : inProgress ? '↻' : String(index + 1).padStart(2, '0')}</span>
                    <span className="catalog-lesson-copy"><strong>{lesson.title}</strong><small>{lesson.summary}</small></span>
                    <span className="catalog-lesson-meta">{lesson.cards.length} kort · {lesson.minutes} min</span>
                    <span className="catalog-lesson-link">{done ? 'Öva igen' : inProgress ? 'Fortsätt' : 'Börja'} <span aria-hidden="true">→</span></span>
                  </Link>
                )
              })}
            </div>}
          </section>
        )
      })}
    </section>
  )
}

export default function CourseCatalog() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedArea = searchParams.get('area')
  const activeAreaId = isCourseAreaId(requestedArea) ? requestedArea : courseAreas[0].id
  const activeArea = courseAreas.find((area) => area.id === activeAreaId) ?? courseAreas[0]
  const progress = getLearnerProgress()
  const areaLessons = lessons.filter((lesson) => lesson.unit.startsWith(activeArea.unitPrefix))
  const completedLessons = areaLessons.filter((lesson) => progress.lessons[lesson.id]?.completedAt).length

  function selectArea(area: CourseAreaId) {
    setSearchParams({ area }, { replace: true })
  }

  return (
    <main className="catalog-page page-container">
      <div className="catalog-heading">
        <div>
          <span className="eyebrow">VÄLJ ETT FOKUS I TAGET</span>
          <h1>Kurser<span className="heading-dot">.</span></h1>
          <p>Välj ett område för att se dess lektioner. Du kan byta fokus när du vill.</p>
        </div>
        <Link className="text-link" to="/placement">Gör nivåcheck <span aria-hidden="true">↗</span></Link>
      </div>

      <nav className="course-area-tabs" aria-label="Kursområden" role="tablist">
        {courseAreas.map((area) => {
          const count = lessons.filter((lesson) => lesson.unit.startsWith(area.unitPrefix)).length
          const done = lessons.filter((lesson) => lesson.unit.startsWith(area.unitPrefix) && progress.lessons[lesson.id]?.completedAt).length
          const selected = area.id === activeAreaId
          return (
            <button
              key={area.id}
              id={`tab-${area.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="course-area-panel"
              className={`course-area-tab${selected ? ' active' : ''}`}
              onClick={() => selectArea(area.id)}
            >
              <span className="course-tab-symbol" aria-hidden="true">{area.symbol}</span>
              <span className="course-tab-copy"><strong>{area.shortTitle}</strong><small>{done}/{count} klara</small></span>
              <span className="course-tab-arrow" aria-hidden="true">→</span>
            </button>
          )
        })}
      </nav>

      <section id="course-area-panel" className={`course-area-panel ${activeArea.tone}`} role="tabpanel" aria-labelledby={`tab-${activeArea.id}`}>
        <div className="course-area-intro">
          <span className="eyebrow">{activeArea.subtitle.toLocaleUpperCase()}</span>
          <h2>{activeArea.title}</h2>
          <p>{activeArea.description}</p>
        </div>
        <div className="area-progress" aria-label={`${completedLessons} av ${areaLessons.length} lektioner avklarade`}>
          <div className="area-progress-copy"><span>Din kursprogress</span><strong>{completedLessons} / {areaLessons.length}</strong></div>
          <div className="skill-progress" role="progressbar" aria-label={`${activeArea.shortTitle} kursprogress`} aria-valuemin={0} aria-valuemax={areaLessons.length} aria-valuenow={completedLessons}>
            <span style={{ width: `${areaLessons.length ? completedLessons / areaLessons.length * 100 : 0}%` }} />
          </div>
        </div>
      </section>

      <CourseUnitList key={activeAreaId} areaLessons={areaLessons} progress={progress} />

      <aside className="catalog-note"><span className="roadmap-mark">道</span><p>JLPT-nivåer är ungefärliga riktmärken. Den här grundbanan tränar läsning och grundläggande språk; den är inte ett officiellt nivåprov.</p></aside>
      <details className="future-levels">
        <summary>Se den långsiktiga kursplanen · ungefär N5 till N1</summary>
        <div className="future-level-list">
          <div><strong>Grund · ungefär N5</strong><small>Aktuella lektioner: skriftsystem, ord och grundgrammatik</small></div>
          <div><strong>N4 · Vardagen</strong><small>Planerat: fler böjningar, dialoger och korta texter</small></div>
          <div><strong>N3 · Självständigt</strong><small>Planerat: längre texter, lyssning och naturligare språk</small></div>
          <div><strong>N2–N1 · Fördjupning</strong><small>Planerat: register, nyanser och avancerad förståelse</small></div>
        </div>
      </details>
    </main>
  )
}

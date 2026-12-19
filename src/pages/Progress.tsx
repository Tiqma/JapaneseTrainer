import { Link } from 'react-router-dom'
import { lessons, skillLabels, type LearningSkill } from '../data/curriculum'
import {
  getSkillStats,
  getCompletedLessons,
  getDueCount,
  getOverallAccuracy,
  practiceCards,
} from '../lib/learningProgress'
import { useState, useRef } from 'react'
import { getLearnerProgress, restoreProgressBackup } from '../lib/learningProgress'
import { t } from '../lib/language'
export default function Progress() {
  const p = getLearnerProgress()
  const stats = getSkillStats()
  const due = getDueCount()
  return (
    <main className="page-container home">
      <h1>{t('Framsteg', 'Progress')}</h1>
      <p className="sub">
        {p.sessions} {t('pass', 'sessions')} · {p.conversations} {t('samtal', 'conversations')} · {getOverallAccuracy()}
        % {t('rätt totalt', 'overall accuracy')}
      </p>
      <section className="panel">
        <div className="line">
          <h2>{t('Lektioner', 'Lessons')}</h2>
          <strong>
            {getCompletedLessons()} / {lessons.length}
          </strong>
        </div>
        <progress value={getCompletedLessons()} max={lessons.length} aria-label={t('Lektioner', 'Lessons')} />
        <div className="tools">
          <Link className="button button-primary" to="/review">
            {t('Repetera', 'Review')} ({due})
          </Link>
          <Link className="button button-quiet" to="/practice/missed">
            {t('Öva misstag', 'Retry mistakes')} ({practiceCards('missed').length})
          </Link>
          <Link className="button button-quiet" to="/placement">
            {t('Nivåtest', 'Placement check')}
          </Link>
        </div>
        <p>
          {t(
            'Missade kort återkommer efter 10 minuter. Rätt svar vid repetition ger längre intervall, från en till 60 dagar.',
            'Missed cards return after ten minutes. Correct reviews increase the interval from one to 60 days.',
          )}
        </p>
      </section>
      <div className="dictionary-grid">
        {(Object.keys(stats) as LearningSkill[]).map((skill) => {
          const s = stats[skill]
          return (
            <section className="panel" key={skill}>
              <h2>{skillLabels[skill]}</h2>
              <p>
                {s.learned} / {s.total} {t('kort övade', 'cards tried')}
              </p>
              <progress value={s.learned} max={s.total} aria-label={skillLabels[skill]} />
              <div className="line">
                <span>{s.learned ? s.accuracy + '% ' + t('rätt', 'correct') : '—'}</span>
                <Link className="text-link" to={'/practice/' + skill}>
                  {t('Öva', 'Practise')} →
                </Link>
              </div>
            </section>
          )
        })}
      </div>
      <ProgressBackup />
    </main>
  )
}
function ProgressBackup() {
  const fileInput = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')

  function downloadBackup() {
    const file = new Blob([JSON.stringify(getLearnerProgress(), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = `tiqma-japanese-learner-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage(t('Säkerhetskopian är nedladdad.', 'Backup downloaded.'))
  }

  async function importBackup(file?: File) {
    if (
      !file ||
      !window.confirm(
        t(
          'Importen ersätter kursframstegen i den här webbläsaren. Fortsätta?',
          'Replace progress and personal words in this browser?',
        ),
      )
    )
      return
    if (restoreProgressBackup(await file.text())) window.location.reload()
    else setMessage(t('Ogiltig fil eller lagring saknas.', 'Invalid file or storage unavailable.'))
  }

  return (
    <details className="progress-backup">
      <summary>
        <span className="eyebrow">
          {t('Säkerhetskopiera eller flytta dina framsteg', 'Back up or restore your progress')}
        </span>
      </summary>
      <div className="progress-backup-body">
        <p>
          {t(
            'Framsteg sparas i den här webbläsaren. Exportera en kopia om du vill säkra den eller flytta till en annan enhet.',
            'Progress and personal words live in this browser. Download a backup before moving to another device.',
          )}
        </p>
        {message && <small role="status">{message}</small>}
        <div className="backup-actions">
          <button className="button button-quiet" onClick={downloadBackup}>
            {t('Ladda ner framsteg', 'Download backup')}
          </button>
          <button className="button button-quiet" onClick={() => fileInput.current?.click()}>
            {t('Återställ från fil', 'Restore from file')}
          </button>
          <input
            ref={fileInput}
            className="visually-hidden"
            type="file"
            accept="application/json,.json"
            onChange={(event) => {
              void importBackup(event.target.files?.[0])
              event.currentTarget.value = ''
            }}
          />
        </div>
      </div>
    </details>
  )
}

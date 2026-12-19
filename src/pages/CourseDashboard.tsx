import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CarFront,
  Bookmark,
  Check,
  ChevronRight,
  Clock3,
  Flame,
  Layers,
  MessagesSquare,
  PencilLine,
  RefreshCw,
  Sparkles,
  Target,
  TextCursorInput,
  Trophy,
} from 'lucide-react'
import { courseAreas } from '../data/courseAreas'
import { lessons } from '../data/curriculum'
import {
  dayKey,
  getDueCount,
  getLearnerProgress,
  getNextLesson,
  isTemporary,
  setDailyGoal,
} from '../lib/learningProgress'
import { lang, t } from '../lib/language'

function DailyGoal() {
  const progress = getLearnerProgress()
  const [goal, setGoal] = useState(progress.dailyGoal)
  const [editing, setEditing] = useState(false)
  const count = progress.activity[dayKey()] ?? 0
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + i)
    return d
  })
  return (
    <section className="daily-card">
      <div className="line">
        <h2>{t('Dagens mål', 'Daily goal')}</h2>
        <button
          className="icon-btn"
          onClick={() => setEditing(!editing)}
          aria-label={t('Ändra mål', 'Edit goal')}
          aria-expanded={editing}
        >
          <PencilLine size={17} />
        </button>
      </div>
      {editing ? (
        <div className="goals">
          {[5, 10, 15, 20, 30, 50].map((n) => (
            <button
              key={n}
              aria-pressed={goal === n}
              onClick={() => {
                setDailyGoal(n)
                setGoal(n)
                setEditing(false)
              }}
            >
              {n}
            </button>
          ))}
        </div>
      ) : (
        <div className="goal-main">
          <div
            className="goal-ring"
            style={{ background: 'conic-gradient(var(--green) ' + Math.min(count / goal, 1) * 360 + 'deg, #e4eee8 0)' }}
          >
            {count >= goal ? <Trophy /> : <Target />}
          </div>
          <div>
            <strong>
              {count} <span>/ {goal}</span>
            </strong>
            <p>{count >= goal ? t('Målet nått!', 'Goal reached!') : t('övningar idag', 'activities today')}</p>
          </div>
        </div>
      )}
      <div className="week">
        {days.map((d) => {
          const key = dayKey(d)
          const active = progress.activity[key] || progress.lastStudyDate === key
          return (
            <div
              key={key}
              aria-current={key === dayKey() ? 'date' : undefined}
              title={key + ' · ' + (progress.activity[key] ?? 0)}
            >
              {d.toLocaleDateString(lang, { weekday: 'narrow' })}
              <span>{active ? <Check size={14} /> : d.getDate()}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default function CourseDashboard() {
  const progress = getLearnerProgress()
  const lesson = getNextLesson()
  const due = getDueCount()
  const finished = lessons.every((l) => progress.lessons[l.id]?.completedAt) && !progress.currentLessonId
  const now = new Date()
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
  const streak =
    progress.lastStudyDate === dayKey() || progress.lastStudyDate === dayKey(yesterday) ? progress.streakDays : 0
  const greeting =
    now.getHours() < 11
      ? t('God morgon', 'Good morning')
      : now.getHours() < 18
        ? t('Hej', 'Hello')
        : t('God kväll', 'Good evening')
  const quick = [
    ['/talk', MessagesSquare, t('Öva samtal', 'Conversation'), t('Tala eller skriv', 'Speak or type'), 'peach'],
    [
      '/review',
      RefreshCw,
      t('Repetition', 'Review'),
      due ? due + t(' kort väntar', ' cards due') : t('Allt i kapp', 'All caught up'),
      'leaf',
    ],
    [
      '/learn/sentences',
      TextCursorInput,
      t('Bygg meningar', 'Build sentences'),
      t('Träna ordföljd', 'Word order'),
      'purple',
    ],
    ['/kana', PencilLine, t('Skriv kana', 'Write kana'), t('Rita och lyssna', 'Trace and listen'), 'gold'],
  ] as const
  const area = courseAreas.find((a) => lesson.unit.startsWith(a.unitPrefix))!
  const number = lessons.filter((l) => l.unit.startsWith(area.unitPrefix)).indexOf(lesson) + 1
  return (
    <main className="page-container home">
      <div className="line greeting">
        <h1>
          {greeting}!{' '}
          <span lang="ja">{now.getHours() < 11 ? 'おはよう' : now.getHours() < 18 ? 'こんにちは' : 'こんばんは'}</span>
        </h1>
        <Link to="/progress" className="streak">
          <Flame size={19} fill="#f98350" />
          {streak} {t(streak === 1 ? 'dag i rad' : 'dagar i rad', 'day streak')}
        </Link>
      </div>
      {isTemporary() && (
        <p role="alert">
          {t(
            'Lagring fungerar inte. Exportera dina framsteg innan du lämnar sidan.',
            'Storage unavailable. Export your progress before leaving this page.',
          )}
        </p>
      )}
      <div className="today">
        <section className="landscape">
          <div className="landscape-copy">
            <div className="overline">
              <Sparkles size={16} />{' '}
              {finished
                ? t('Grundkurs klar', 'Course complete')
                : area.shortTitle + '  ·  ' + t('Lektion ', 'Lesson ') + number}
            </div>
            <h2>{finished ? t('Bra jobbat!', 'Well done!') : lesson.title}</h2>
            <div className="lesson-facts">
              <Clock3 size={16} />
              {lesson.minutes} min <Layers size={16} />
              {lesson.cards.length} {t('kort', 'cards')}
            </div>
            <Link className="button go" to={finished ? '/talk' : '/learn/' + lesson.id}>
              {finished
                ? t('Öva samtal', 'Practise conversation')
                : progress.currentLessonId
                  ? t('Fortsätt lektionen', 'Continue lesson')
                  : t('Starta lektion', 'Start lesson')}
              <ArrowRight size={19} />
            </Link>
          </div>
        </section>
        <DailyGoal />
      </div>
      <div className="line home-heading">
        <h2>{t('Snabbträning', 'Quick practice')}</h2>
        <Link to="/placement">
          {t('Gör nivåtest', 'Placement check')} <ChevronRight />
        </Link>
      </div>
      <div className="home-grid">
        {quick.map(([to, Icon, title, caption, color]) => (
          <Link className="quick" key={to} to={to}>
            <span className={'square ' + color}>
              <Icon size={23} />
            </span>
            <div>
              <strong>{title}</strong>
              <small>{caption}</small>
            </div>
            <ChevronRight size={17} />
          </Link>
        ))}
      </div>
      <div className="line home-heading">
        <h2>{t('Mina kurser', 'My courses')}</h2>
        <Link to="/courses">
          {t('Alla lektioner', 'All lessons')} <ChevronRight />
        </Link>
      </div>
      <div className="home-grid">
        {courseAreas.map((a, i) => {
          const group = lessons.filter((l) => l.unit.startsWith(a.unitPrefix))
          const n = group.filter((l) => progress.lessons[l.id]?.completedAt).length
          return (
            <Link
              key={a.id}
              to={'/courses?area=' + a.id}
              className={'pathway ' + ['peach', 'leaf', 'gold', 'purple'][i]}
            >
              <span lang="ja">{a.symbol}</span>
              <h3>{a.shortTitle}</h3>
              <small>
                {n} / {group.length} {t('lektioner', 'lessons')}
              </small>
              <progress value={n} max={group.length} aria-label={a.shortTitle} />
            </Link>
          )
        })}
      </div>
      <div className="extras">
        <Link to="/learn/n5-driving-game">
          <CarFront />
          {t('Kör genom stan', 'Drive through town')}
        </Link>
        <Link to="/practice/missed">
          <Target />
          {t('Öva misstag', 'Work on mistakes')}
        </Link>
        <Link to="/practice/saved">
          <Bookmark />
          {t('Sparade kort', 'Saved cards')} ({progress.saved.length})
        </Link>
        <Link to="/dictionary?tab=mine">
          <Layers />
          {t('Mina ord', 'My words')} ({progress.words.length})
        </Link>
      </div>
    </main>
  )
}

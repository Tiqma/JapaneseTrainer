import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { wordTopics, wordById } from '../data/wordlist'
import Question from '../components/Question'
import { lessonById } from '../data/curriculum'
import {
  completeLesson,
  completeReviewSession,
  getDueCards,
  getLessonPosition,
  startLesson,
  recordAnswer,
  getLearnerProgress,
  getNextLesson,
  practiceSession,
  getDueCount,
} from '../lib/learningProgress'
import { useAnswerMode } from '../hooks/useAnswerMode'
import { shuffle } from '../lib/shuffle'
import { explanations } from '../data/VerbFormExplanations'
import { t } from '../lib/language'

export default function StudySession({ review = false }: { review?: boolean }) {
  const { lessonId = '', focus = '' } = useParams()
  const group = wordById.get(focus)?.optionGroup ?? focus
  const topic = wordTopics.find((item) => item.id === group)
  const wordTitle = topic?.topic ?? (focus === 'words' ? t('Ordlista', 'Wordlist') : undefined)
  const dictionary = topic ? '/dictionary?topic=' + topic.id : '/dictionary'
  const lesson = lessonById(lessonId)
  const [cards, setCards] = useState(() => (review ? getDueCards(20) : (lesson?.cards ?? practiceSession(focus))))
  const [index, setIndex] = useState(() => (lesson ? getLessonPosition(lessonId) : 0))
  const [results, setResults] = useState<boolean[]>(() =>
    lesson ? (getLearnerProgress().lessons[lessonId]?.results ?? []) : [],
  )
  const [done, setDone] = useState(false)
  const [retry, setRetry] = useState(false)
  const [listening, setListening] = useState(false)
  const current = cards[index]
  const mode = useAnswerMode(results[index] !== undefined || done)
  const form = lessonId.split('-')[1]
  const rules = form === 'te' || form === 'ta' || form === 'nai' ? explanations[form] : null
  const missed = useMemo(() => cards.filter((_, i) => results[i] === false), [results, cards])
  useEffect(() => {
    if (lesson && !retry) startLesson(lessonId, index)
  }, [lessonId, lesson, index, retry])
  function grade(right: boolean) {
    if (results[index] !== undefined) return
    recordAnswer(current, right, retry ? undefined : lesson?.id)
    const updated = [...results]
    updated[index] = right
    setResults(updated)
  }
  function advance() {
    if (index + 1 < cards.length) {
      setIndex(index + 1)
    } else {
      if (lesson && !retry) completeLesson(lesson.id, results.filter(Boolean).length, cards.length)
      else completeReviewSession()
      setDone(true)
    }
  }
  const empty = review
    ? t('Allt i kapp!', 'All caught up!')
    : focus === 'missed'
      ? t('Inga misstag kvar!', 'No mistakes left!')
      : focus === 'saved'
        ? t('Spara kort med bokmärket först.', 'Bookmark some cards first.')
        : focus === 'custom'
          ? t('Lägg till egna ord först.', 'Add your own words first.')
          : t('Inga kort hittades.', 'No cards found.')
  const title = retry
    ? t('Försök igen', 'Try again')
    : (lesson?.title ?? wordTitle ?? (review ? t('Repetition', 'Review') : t('Snabbträning', 'Quick practice')))
  const next = getNextLesson()
  const due = Object.values(getLearnerProgress().cards)
    .map((card) => card.dueAt)
    .filter((time) => time > Date.now())
    .sort((a, b) => a - b)[0]
  return (
    <main className="page-container study-page">
      <Link className="back-link" to={wordTitle ? dictionary : '/'}>
        {wordTitle ? t('← Ordlista', '← Wordlist') : t('← Hem', '← Home')}
      </Link>
      {!current ? (
        <section className="empty-study">
          <h1>{empty}</h1>
          {review && due && (
            <p>
              {t('Nästa repetition', 'Next review')} · {new Date(due).toLocaleString()}
            </p>
          )}
          <Link to={focus === 'custom' ? '/dictionary?tab=mine' : '/courses'} className="button button-primary">
            {focus === 'custom' ? t('Mina ord', 'My words') : t('Kurser', 'Courses')}
          </Link>
        </section>
      ) : done ? (
        <section className="study-result">
          <span className="result-icon">{missed.length ? '学' : '花'}</span>
          <h1>{t('Passet är klart!', 'Session complete!')}</h1>
          <p className="study-result-score">
            {results.filter(Boolean).length} / {cards.length}
          </p>
          {missed.map((c) => (
            <p key={c.id}>
              {c.front} → <strong>{c.answer}</strong>
            </p>
          ))}
          <div className="result-actions">
            {missed.length > 0 && (
              <button
                className="button button-primary"
                onClick={() => {
                  setCards(shuffle(missed))
                  setResults([])
                  setIndex(0)
                  setRetry(true)
                  setDone(false)
                }}
              >
                {t('Öva misstag', 'Retry mistakes')} ({missed.length})
              </button>
            )}
            {getDueCount() > 0 && (
              <Link className="button button-quiet" to="/review">
                {t('Repetera', 'Review')}
              </Link>
            )}
            {wordTitle ? (
              <Link className="button button-quiet" to={dictionary}>
                {t('Till ordlistan', 'Back to wordlist')}
              </Link>
            ) : (
              <Link className="button button-quiet" to={'/learn/' + next.id}>
                {t('Nästa', 'Next')} · {next.title}
              </Link>
            )}
          </div>
        </section>
      ) : (
        <section className="study-card">
          <div className="line">
            <h1>{title}</h1>
            <strong>
              {index + 1} / {cards.length}
            </strong>
          </div>
          <progress value={index + Number(results[index] !== undefined)} max={cards.length} aria-label={title} />
          {lesson && !retry && (
            <details className="guide">
              <summary>{t('Lär dig först', 'Study first')}</summary>
              <p>{lesson.summary}</p>
              {rules && (
                <div>
                  <p>Ichidan · {rules.ichidanExample}</p>
                  <p>
                    {t('Undantag', 'Irregular verbs')} ·{' '}
                    {rules.irregulars
                      .map((entry) => entry.verb.split(' ')[0] + ' → ' + entry.result.split(' ')[0])
                      .join(' · ')}
                  </p>
                  <strong>Godan</strong>
                  {rules.godanRules.map((rule) => (
                    <p key={rule.ending}>
                      {rule.ending} → {rule.becomes} · {rule.example}
                    </p>
                  ))}
                </div>
              )}
              {cards.map((c) => (
                <p key={c.id}>
                  {c.front} · <strong>{c.answer}</strong>
                </p>
              ))}
            </details>
          )}
          <Question
            {...mode}
            key={current.id}
            card={current}
            pool={lesson?.cards ?? cards}
            result={results[index]}
            onCheck={grade}
            onNext={advance}
            last={index + 1 === cards.length}
            listening={listening}
            setListening={setListening}
          />
        </section>
      )}
    </main>
  )
}

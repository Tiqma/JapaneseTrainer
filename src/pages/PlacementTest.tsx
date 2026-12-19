import { useState } from 'react'
import { Link } from 'react-router-dom'
import Question from '../components/Question'
import { lessonById, skillLabels } from '../data/curriculum'
import { useAnswerMode } from '../hooks/useAnswerMode'
import { t } from '../lib/language'
import { shuffle } from '../lib/shuffle'

function pickQuestions() {
  return [
    'hira-vowels',
    'hira-n',
    'hira-combos',
    'kata-stn',
    'hira-reading',
    'n5-food',
    'n5-places',
    'particles',
    'n5-copula',
    'forms-te',
    'forms-nai',
    'forms-ta',
  ].map((id) => {
    const lesson = lessonById(id)!
    return { lesson, card: shuffle(lesson.cards)[0] }
  })
}

export default function PlacementTest() {
  const [questions, setQuestions] = useState(pickQuestions)
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<boolean[]>([])
  const [listening, setListening] = useState(false)
  const mode = useAnswerMode(results[index] !== undefined)
  const current = questions[index]
  const score = results.filter(Boolean).length
  const recommendation = questions[results.indexOf(false)]?.lesson ?? lessonById('dialogues')!
  return (
    <main className="page-container home">
      <h1>{t('Nivåtest', 'Placement check')}</h1>
      <p className="sub">
        {t(
          '12 frågor ger en startpunkt. Testet påverkar inte din repetitionskö och är inget officiellt JLPT-prov.',
          '12 questions suggest a starting point. This is an informal check and leaves your review queue unchanged.',
        )}
      </p>
      {current ? (
        <section className="study-card">
          <div className="line">
            <strong>
              {index + 1} / {questions.length}
            </strong>
            <span>
              {score} {t('rätt', 'correct')}
            </span>
          </div>
          <progress aria-label={t('Framsteg', 'Progress')} value={results.length} max={questions.length} />
          <Question
            {...mode}
            key={current.card.id}
            card={current.card}
            pool={current.lesson.cards}
            result={results[index]}
            onCheck={(right) => setResults([...results, right])}
            onNext={() => setIndex(index + 1)}
            last={index === questions.length - 1}
            listening={listening}
            setListening={setListening}
          />
        </section>
      ) : (
        <section className="study-result">
          <h2>
            {score} / {questions.length}
          </h2>
          {[...new Set(questions.map((q) => q.card.skill))].map((skill) => {
            const items = results.filter((_, i) => questions[i].card.skill === skill)
            return (
              <p key={skill}>
                {skillLabels[skill]} · {items.filter(Boolean).length} / {items.length}
              </p>
            )
          })}
          <div className="result-actions">
            <Link className="button button-primary" to={'/learn/' + recommendation.id}>
              {t('Prova', 'Try')} · {recommendation.title}
            </Link>
            <button
              className="button button-quiet"
              onClick={() => {
                setIndex(0)
                setResults([])
                setQuestions(pickQuestions())
              }}
            >
              {t('Nytt test', 'New check')}
            </button>
          </div>
        </section>
      )}
    </main>
  )
}

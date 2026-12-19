import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Bookmark, PencilLine, Trash2, Volume2 } from 'lucide-react'
import { lessons, type LearningCard } from '../data/curriculum'
import { t } from '../lib/language'
import { editWord, getLearnerProgress, personalCards, toggleSaved, type PersonalWord } from '../lib/learningProgress'
import { useSpeech } from '../hooks/useSpeech'

const entries = lessons.flatMap((l) =>
  l.cards.filter(
    (c) =>
      (c.skill === 'vocabulary' && !c.frontLanguage && c.optionGroup !== 'driving-directions') ||
      c.optionGroup === 'kanji',
  ),
)
const blank = { front: '', reading: '', answer: '', category: '', id: '' }

export default function CourseDictionary() {
  const [params, setParams] = useSearchParams()
  const mine = params.get('tab') === 'mine'
  const [word, setWord] = useState<PersonalWord>(blank)
  const [progress, refresh] = useState(getLearnerProgress)
  const [q, setQ] = useState('')
  const { speak, error } = useSpeech()
  const cards = mine ? personalCards(progress) : entries
  const filtered = cards.filter((c) =>
    [
      c.front,
      c.reading,
      c.answer,
      c.explanation,
      ...(c.accepted ?? []),
      progress.words.find((w) => w.id === c.id)?.category,
    ]
      .join(' ')
      .normalize('NFKC')
      .toLowerCase()
      .includes(q.normalize('NFKC').trim().toLowerCase()),
  )
  function save(e: React.FormEvent) {
    e.preventDefault()
    if (!word.front.trim() || !word.answer.trim()) return
    editWord({
      ...word,
      id: word.id || 'custom-' + crypto.randomUUID(),
      front: word.front.trim(),
      answer: word.answer.trim(),
    })
    setWord(blank)
    refresh(getLearnerProgress())
    setQ('')
  }
  function renderEntry(card: LearningCard) {
    const custom = progress.words.find((w) => w.id === card.id)
    const source = lessons.find((l) => l.cards.includes(card))
    const saved = progress.saved.includes(card.id)
    return (
      <article className="dictionary-card" key={card.id}>
        <div className="line">
          <small>{custom?.category || source?.title || t('Eget ord', 'My word')}</small>
          <div className="tools">
            <button
              className="icon-btn"
              aria-label={t('Lyssna', 'Listen')}
              onClick={() => speak(card.audio || card.front.match(/（(.+?)）/)?.[1] || card.front)}
            >
              <Volume2 size={17} />
            </button>
            <button
              className="icon-btn"
              aria-label={t('Spara kort', 'Bookmark card')}
              aria-pressed={saved}
              onClick={() => {
                toggleSaved(card.id)
                refresh(getLearnerProgress())
              }}
            >
              <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
        <h2 lang="ja">{card.front}</h2>
        <p>
          {custom?.reading && custom.reading + ' · '}
          {card.answer}
        </p>
        {custom ? (
          <div className="tools">
            <button
              aria-label={t('Redigera', 'Edit')}
              onClick={() => {
                setWord(custom)
                window.scrollTo(0, 0)
              }}
            >
              <PencilLine size={17} />
              {t('Ändra', 'Edit')}
            </button>
            <button
              aria-label={t('Ta bort', 'Delete')}
              onClick={() => {
                if (window.confirm(t('Ta bort ordet och dess framsteg?', 'Delete word and its progress?'))) {
                  editWord(custom, true)
                  refresh(getLearnerProgress())
                  if (word.id === card.id) setWord(blank)
                }
              }}
            >
              <Trash2 size={17} />
            </button>
          </div>
        ) : (
          <>
            <small>{card.explanation}</small>
            <Link className="text-link" to={'/learn/' + source?.id}>
              {t('Öppna lektion', 'Open lesson')} →
            </Link>
          </>
        )}
      </article>
    )
  }
  return (
    <main className="page-container home">
      <h1>{t('Ord & kanji', 'Words & kanji')}</h1>
      <div className="tools">
        <div className="switch">
          {[false, true].map((personal) => (
            <button
              key={String(personal)}
              aria-pressed={personal === mine}
              onClick={() => {
                setParams(personal ? { tab: 'mine' } : {})
                setQ('')
              }}
            >
              {personal ? t('Mina ord', 'My words') : t('Kursord', 'Course words')}
            </button>
          ))}
        </div>
        <Link to="/practice/saved" className="text-link">
          {t('Öva sparade', 'Practise saved')} ({progress.saved.length})
        </Link>
        {mine && cards.length > 0 && (
          <Link className="text-link" to="/practice/custom">
            {t('Öva mina ord', 'Practise my words')} →
          </Link>
        )}
      </div>
      {mine && (
        <section className="panel">
          <p>
            {t(
              'Sparas i den här webbläsaren. Säkerhetskopiera under Framsteg.',
              'Stored in this browser. Back up your list under Progress.',
            )}
          </p>
          <form className="word-form" onSubmit={save}>
            {(
              [
                ['front', t('Japanska', 'Japanese')],
                ['reading', t('Läsning', 'Reading')],
                ['answer', t('Betydelse', 'Meaning')],
                ['category', t('Kategori', 'Category')],
              ] as const
            ).map(([field, label]) => (
              <label key={field}>
                {label}
                <input
                  required={field === 'front' || field === 'answer'}
                  maxLength={120}
                  value={word[field]}
                  onChange={(e) => setWord({ ...word, [field]: e.target.value })}
                />
              </label>
            ))}
            <button className="button button-primary">
              {word.id ? t('Spara', 'Save') : t('Lägg till', 'Add word')}
            </button>
            {word.id && (
              <button type="button" onClick={() => setWord(blank)}>
                {t('Avbryt', 'Cancel')}
              </button>
            )}
          </form>
        </section>
      )}
      <label className="dictionary-search">
        {t('Sök', 'Search')} · {filtered.length}
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('Sök bland orden…', 'Search words…')}
        />
      </label>
      {error && <p role="status">{error}</p>}
      <section className="dictionary-grid">{filtered.map(renderEntry)}</section>
      {!filtered.length && <p>{t('Inga ord att visa.', 'No words to show.')}</p>}
    </main>
  )
}

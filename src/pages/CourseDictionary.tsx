import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Bookmark, PencilLine, Trash2, Volume2 } from 'lucide-react'
import { lessons, type LearningCard } from '../data/curriculum'
import { t } from '../lib/language'
import { editWord, getLearnerProgress, personalCards, toggleSaved, type PersonalWord } from '../lib/learningProgress'
import { useSpeech } from '../hooks/useSpeech'

import { courseWords, wordById, wordCards, wordTopics, searchWords } from '../data/wordlist'

const entries = [...wordCards, ...courseWords]
const batch = 24

const blank = { front: '', reading: '', answer: '', category: '', id: '' }

export default function CourseDictionary() {
  const [params, setParams] = useSearchParams()
  const mine = params.get('tab') === 'mine'
  const [word, setWord] = useState<PersonalWord>(blank)
  const [progress, refresh] = useState(getLearnerProgress)
  const [q, setQ] = useState('')
  const { speak, error } = useSpeech()
  const [limit, setLimit] = useState(batch)
  const topic = wordTopics.find((group) => group.id === params.get('topic'))
  const course = params.get('tab') === 'course'
  const collection = topic ? wordCards.filter((card) => card.optionGroup === topic.id) : wordCards
  const cards = mine ? personalCards(progress) : course ? courseWords : topic ? collection : entries
  const studied = collection.filter((card) => progress.cards[card.id]).length
  const filtered = searchWords(cards, q)
  function selectList(next: Record<string, string>) {
    setParams(next)
    setQ('')
    setLimit(batch)
  }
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
    const entry = wordById.get(card.id)
    const custom = mine ? progress.words.find((w) => w.id === card.id) : undefined
    const source = entry ? undefined : lessons.find((l) => l.cards.includes(card))
    const saved = progress.saved.includes(card.id)
    return (
      <article className="dictionary-card" key={card.id}>
        <div className="line">
          <small>{entry?.topic || custom?.category || source?.title || t('Eget ord', 'My word')}</small>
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
        {entry && (
          <small lang="en">
            {entry.reading !== entry.front && (
              <>
                <span lang="ja">{entry.reading}</span> ·{' '}
              </>
            )}
            {entry.romaji} · {entry.kind}
          </small>
        )}
        <p lang={entry ? 'en' : undefined}>
          {custom?.reading && custom.reading + ' · '}
          {entry ? entry.meanings.slice(0, 2).join(' / ') : card.answer}
        </p>
        {entry ? (
          <Link className="text-link" to={'/practice/' + entry.id}>
            {t('Öva ordet', 'Practise word')} →
          </Link>
        ) : custom ? (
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
          {[
            ['all', t('Alla ord', 'All words')],
            ['course', t('Kursord', 'Course words')],
            ['mine', t('Mina ord', 'My words')],
          ].map(([tab, label]) => (
            <button
              key={tab}
              aria-pressed={tab === (mine ? 'mine' : course ? 'course' : 'all')}
              onClick={() => selectList(tab === 'all' ? {} : { tab })}
            >
              {label}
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
      {!mine && !course && (
        <section className="word-collection">
          <div>
            <h2>{t('1 000 japanska ord', '1,000 Japanese words')}</h2>
            <p>
              {studied} / {collection.length} {t('övade', 'practised')} · {t('Engelska svar', 'English answers')}
            </p>
          </div>
          <select
            aria-label={t('Ämne', 'Topic')}
            value={topic?.id ?? ''}
            onChange={(event) => selectList(event.target.value ? { topic: event.target.value } : {})}
          >
            <option value="">
              {t('Alla ämnen', 'All topics')} ({wordTopics.length})
            </option>
            {wordTopics.map((group) => (
              <option key={group.id} value={group.id}>
                {group.topic}
              </option>
            ))}
          </select>
          <Link className="button button-primary" to={'/practice/' + (topic?.id ?? 'words')}>
            {t('Öva 20 ord', 'Practise 20 words')} →
          </Link>
        </section>
      )}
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
          onChange={(e) => {
            setQ(e.target.value)
            setLimit(batch)
          }}
          placeholder={
            mine || course
              ? t('Sök bland orden…', 'Search words…')
              : t('Japanska, kana, romaji eller engelska…', 'Japanese, kana, romaji or English…')
          }
        />
      </label>
      {error && <p role="status">{error}</p>}
      <section className="dictionary-grid">{filtered.slice(0, limit).map(renderEntry)}</section>
      {filtered.length > limit && (
        <button className="button button-quiet more-words" onClick={() => setLimit(limit + batch)}>
          {t('Visa fler', 'Show more')} ({filtered.length - limit})
        </button>
      )}
      {!filtered.length && <p>{t('Inga ord att visa.', 'No words to show.')}</p>}
    </main>
  )
}

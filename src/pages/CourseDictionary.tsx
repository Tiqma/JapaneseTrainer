import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { lessons } from '../data/curriculum'

const entries = lessons.flatMap((lesson) => lesson.cards
  .filter((card) => card.skill === 'vocabulary')
  .map((card) => ({ ...card, lessonId: lesson.id, lessonTitle: lesson.title })))

export default function CourseDictionary() {
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase()
    return entries.filter((entry) => !search || `${entry.front} ${entry.answer} ${entry.explanation}`.toLocaleLowerCase().includes(search))
  }, [query])

  return (
    <main className="dictionary-page page-container">
      <Link className="back-link" to="/">← Till kursöversikten</Link>
      <section className="dictionary-intro"><span className="eyebrow">ORD FRÅN GRUNDBANAN</span><h1>Japanska i sitt sammanhang<span className="heading-dot">.</span></h1><p>Sök i kursens ord och kanji. För att få orden att fastna, öppna lektionen och försök minnas innan du visar svaret.</p><label className="dictionary-search">Sök på japanska eller svenska<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Exempel: station, vän, 水…" /></label><span className="dictionary-count">{filtered.length} av {entries.length} kursord</span></section>
      <section className="dictionary-grid" aria-label="Kursord">
        {filtered.map((entry) => <article className="dictionary-card" key={entry.id}><div className="dictionary-card-top"><span className="question-skill">KURSORD</span><span className="dictionary-reading">Lärs i: {entry.lessonTitle}</span></div><h2 lang="ja">{entry.front}</h2><p>{entry.answer}</p><small>{entry.explanation}</small><Link className="text-link" to={`/learn/${entry.lessonId}`}>Öva ordet i lektionen <span aria-hidden="true">→</span></Link></article>)}
        {filtered.length === 0 && <div className="empty-study"><h2>Inga träffar ännu.</h2><p>Prova ett japanskt ord, en kanji eller en svensk betydelse.</p></div>}
      </section>
    </main>
  )
}

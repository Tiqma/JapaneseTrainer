import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Volume2 } from 'lucide-react'
import { allLearningCards } from '../data/curriculum'
import { t } from '../lib/language'
import { useSpeech } from '../hooks/useSpeech'

function Pad({ symbol }: { symbol: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [trace, setTrace] = useState(true)
  function draw(event: React.PointerEvent<HTMLCanvasElement>, start: boolean) {
    const target = event.currentTarget
    if (start) target.setPointerCapture(event.pointerId)
    if (!target.hasPointerCapture(event.pointerId)) return
    const ctx = target.getContext('2d')
    if (!ctx) return
    const box = target.getBoundingClientRect()
    const x = ((event.clientX - box.left) * target.width) / box.width
    const y = ((event.clientY - box.top) * target.height) / box.height
    ctx.strokeStyle = '#116651'
    ctx.lineWidth = 13
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    if (start) {
      ctx.beginPath()
      ctx.moveTo(x, y)
    }
    ctx.lineTo(x, y)
    ctx.stroke()
  }
  return (
    <>
      <div className="pad">
        {trace && (
          <span lang="ja" style={{ fontSize: symbol.length > 1 ? '120px' : '180px' }}>
            {symbol}
          </span>
        )}
        <canvas
          ref={canvas}
          width="560"
          height="560"
          aria-label={t('Rityta', 'Tracing pad')}
          onPointerDown={(e) => draw(e, true)}
          onPointerMove={(e) => draw(e, false)}
        />
      </div>
      <div className="line">
        <label>
          <input type="checkbox" checked={trace} onChange={() => setTrace(!trace)} /> {t('Visa mall', 'Show guide')}
        </label>
        <button
          className="button button-quiet"
          onClick={() => canvas.current?.getContext('2d')?.clearRect(0, 0, 560, 560)}
        >
          {t('Rensa', 'Clear')}
        </button>
      </div>
    </>
  )
}

export default function Kana() {
  const [script, setScript] = useState('hiragana')
  const [index, setIndex] = useState(0)
  const cards = allLearningCards.filter((c) => c.skill === script)
  const card = cards[index]
  const { speak, error } = useSpeech()
  return (
    <main className="page-container home">
      <h1>{t('Skriv kana', 'Write kana')}</h1>
      <p className="sub">
        {t(
          'Välj ett tecken. Rita först med mallen och sedan ur minnet.',
          'Choose a character. Trace it, then hide the guide and draw from memory.',
        )}
      </p>
      <div className="talk-grid">
        <section className="panel">
          <div className="line">
            <h2>
              {card.front} · {card.answer}
            </h2>
            <button className="icon-btn" aria-label={t('Lyssna', 'Listen')} onClick={() => speak(card.front)}>
              <Volume2 />
            </button>
          </div>
          <Pad key={card.id} symbol={card.front} />
          {error && <p role="status">{error}</p>}
          <button className="button button-primary wide" onClick={() => setIndex((index + 1) % cards.length)}>
            {t('Nästa tecken', 'Next character')}
          </button>
        </section>
        <section className="panel">
          <div className="line">
            <div className="switch">
              {['hiragana', 'katakana'].map((s) => (
                <button
                  key={s}
                  aria-pressed={script === s}
                  onClick={() => {
                    setIndex(0)
                    setScript(s)
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            <Link className="text-link" to={'/practice/' + script}>
              {t('Blandat test', 'Mixed quiz')} →
            </Link>
          </div>
          <div className="kana-grid">
            {cards.map((c, i) => (
              <button key={c.id} aria-pressed={i === index} onClick={() => setIndex(i)}>
                <span lang="ja">{c.front}</span>
                <small>{c.answer}</small>
              </button>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

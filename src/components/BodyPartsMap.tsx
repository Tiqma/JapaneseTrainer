import { useSpeech } from '../hooks/useSpeech'
import { t } from '../lib/language'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { bodyParts, type BodyPartTerm } from '../data/curriculum'
import { completeLesson, getLearnerProgress, startLesson } from '../lib/learningProgress'

function HotspotShape({ zone }: { zone: string }) {
  switch (zone) {
    case 'head':
      return <ellipse cx="150" cy="61" rx="34" ry="42" />
    case 'face':
      return <ellipse cx="150" cy="72" rx="22" ry="24" />
    case 'eyes':
      return (
        <g>
          <ellipse cx="139" cy="58" rx="6" ry="4" />
          <ellipse cx="161" cy="58" rx="6" ry="4" />
        </g>
      )
    case 'ears':
      return (
        <g>
          <ellipse cx="113" cy="65" rx="8" ry="13" />
          <ellipse cx="187" cy="65" rx="8" ry="13" />
        </g>
      )
    case 'nose':
      return <path d="M150 61 L143 78 Q150 83 157 78 Z" />
    case 'mouth':
      return <path d="M140 91 Q150 98 160 91 Q150 105 140 91 Z" />
    case 'neck':
      return <rect x="137" y="98" width="26" height="31" rx="10" />
    case 'shoulders':
      return <path d="M111 132 Q115 118 140 115 L160 115 Q185 118 189 132 L175 150 L125 150 Z" />
    case 'arms':
      return (
        <g>
          <path d="M116 132 L99 184 L86 232" />
          <path d="M184 132 L201 184 L214 232" />
        </g>
      )
    case 'hands':
      return (
        <g>
          <ellipse cx="84" cy="245" rx="12" ry="17" />
          <ellipse cx="216" cy="245" rx="12" ry="17" />
        </g>
      )
    case 'stomach':
      return <ellipse cx="150" cy="195" rx="25" ry="31" />
    case 'back':
      return <path d="M119 137 Q122 119 142 119 L158 119 Q178 119 181 137 L174 220 Q150 238 126 220 Z" />
    case 'legs':
      return (
        <g>
          <path d="M137 226 L130 310 L122 390" />
          <path d="M163 226 L170 310 L178 390" />
        </g>
      )
    case 'feet':
      return (
        <g>
          <ellipse cx="119" cy="405" rx="19" ry="11" />
          <ellipse cx="181" cy="405" rx="19" ry="11" />
        </g>
      )
    default:
      return null
  }
}

function BodySilhouette({
  view,
  selectedId,
  onHighlight,
  onActivate,
}: {
  view: 'front' | 'back'
  selectedId: string
  onHighlight: (part: BodyPartTerm) => void
  onActivate: (part: BodyPartTerm) => void
}) {
  return (
    <svg
      className="body-illustration"
      viewBox="0 0 300 430"
      role="group"
      aria-label={
        view === 'front'
          ? t('Interaktiv kroppskarta, framifrån', 'Interactive body map, front')
          : t('Interaktiv kroppskarta, bakifrån', 'Interactive body map, back')
      }
    >
      <g className="body-silhouette" aria-hidden="true">
        {view === 'front' && (
          <path
            className="face-hair-back"
            d="M116 54 C108 29 119 11 145 10 C173 7 193 27 185 58 L181 101 Q178 111 169 105 L171 61 Q160 49 151 33 Q141 48 125 52 L130 103 Q123 111 118 101 Z"
          />
        )}
        <ellipse className="body-head" cx="150" cy="61" rx="37" ry="44" />
        <rect x="137" y="98" width="26" height="30" rx="10" />
        <path d="M113 126 Q127 112 150 112 Q173 112 187 126 L181 218 Q168 232 150 232 Q132 232 119 218 Z" />
        <path className="body-limb" d="M118 131 L100 184 L87 235 M182 131 L200 184 L213 235" />
        <ellipse cx="84" cy="245" rx="11" ry="15" />
        <ellipse cx="216" cy="245" rx="11" ry="15" />
        <path className="body-limb" d="M137 224 L130 310 L122 390 M163 224 L170 310 L178 390" />
        <ellipse cx="119" cy="405" rx="18" ry="10" />
        <ellipse cx="181" cy="405" rx="18" ry="10" />
        {view === 'front' ? (
          <g className="face-details" aria-hidden="true">
            <path
              className="face-hair"
              d="M113 57 C108 30 123 15 145 14 C168 10 189 27 186 54 L179 48 C172 43 169 34 168 28 C157 39 138 43 122 40 L118 57 Z"
            />
            <path className="face-brow" d="M130 50 Q138 46 145 50 M155 50 Q162 46 170 50" />
            <path
              className="face-lashes"
              d="M131 55 L128 52 M135 53 L134 50 M142 53 L144 50 M157 53 L155 50 M164 53 L165 50 M169 55 L172 52"
            />
            <ellipse className="face-eye-white" cx="138" cy="59" rx="7" ry="5" />
            <ellipse className="face-eye-white" cx="162" cy="59" rx="7" ry="5" />
            <circle className="face-iris" cx="139" cy="59" r="2.8" />
            <circle className="face-iris" cx="161" cy="59" r="2.8" />
            <circle className="face-eye-glint" cx="140" cy="58" r=".8" />
            <circle className="face-eye-glint" cx="162" cy="58" r=".8" />
            <path className="face-nose" d="M150 61 L146 72 Q150 75 154 72" />
            <path className="face-mouth" d="M140 82 Q150 92 160 82" />
            <path className="face-ear-detail" d="M114 59 Q108 64 115 70 M186 59 Q192 64 185 70" />
          </g>
        ) : (
          <path className="back-detail" d="M150 124 L150 213" />
        )}
      </g>
      {bodyParts
        .filter((part) => part.view === 'both' || part.view === view)
        .map((part) => (
          <BodyHotspot
            key={part.id}
            part={part}
            selected={part.id === selectedId}
            onHighlight={onHighlight}
            onActivate={onActivate}
          />
        ))}
    </svg>
  )
}

function BodyHotspot({
  part,
  selected,
  onHighlight,
  onActivate,
}: {
  part: BodyPartTerm
  selected: boolean
  onHighlight: (part: BodyPartTerm) => void
  onActivate: (part: BodyPartTerm) => void
}) {
  function activate() {
    onHighlight(part)
    onActivate(part)
  }
  return (
    <g
      className={`body-hotspot${selected ? ' selected' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={`${part.kana}, ${part.romaji}, ${part.meaning}`}
      onMouseEnter={() => onHighlight(part)}
      onFocus={() => onHighlight(part)}
      onClick={activate}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          activate()
        }
      }}
    >
      <HotspotShape zone={part.zone} />
    </g>
  )
}

export default function BodyPartsMap() {
  const { speak: speakJapanese, error } = useSpeech()
  const [view, setView] = useState<'front' | 'back'>('front')
  const [selectedId, setSelectedId] = useState('head')
  const alreadyCompleted = Boolean(getLearnerProgress().lessons['n5-body-parts']?.completedAt)
  const [explored, setExplored] = useState<string[]>(() => (alreadyCompleted ? bodyParts.map((part) => part.id) : []))
  const [completed, setCompleted] = useState(alreadyCompleted)
  const visibleParts = bodyParts.filter((part) => part.view === 'both' || part.view === view)
  const selected = visibleParts.find((part) => part.id === selectedId) ?? visibleParts[0]

  useEffect(() => {
    if (!alreadyCompleted) startLesson('n5-body-parts')
  }, [alreadyCompleted])

  function selectPart(part: BodyPartTerm) {
    setSelectedId(part.id)
    if (part.view !== 'both' && part.view !== view) setView(part.view)
    if (!explored.includes(part.id)) {
      const next = [...explored, part.id]
      setExplored(next)
      if (next.length === bodyParts.length && !completed) {
        completeLesson('n5-body-parts', bodyParts.length, bodyParts.length)
        setCompleted(true)
      }
    }
  }

  function activatePart(part: BodyPartTerm) {
    speakJapanese(part.kana)
  }

  return (
    <main className="body-map-page page-container">
      <Link className="back-link" to="/courses?area=vocabulary">
        {t('← Till ordkurserna', '← Vocabulary')}
      </Link>
      <section className="interactive-lesson-heading">
        <div>
          <span className="eyebrow">
            {t('ORD I VARDAGEN · KROPPSDELAR', 'EVERYDAY WORDS · BODY PARTS')} · {explored.length}/{bodyParts.length}{' '}
            {t('UTFORSKADE', 'EXPLORED')}
          </span>
          <h1>
            {t('Kroppen på japanska', 'The body in Japanese')}
            <span className="heading-dot">.</span>
          </h1>
          <p>
            {t(
              'Peka ut en kroppsdel för att se kanji, kana och romaji. På telefonen kan du trycka direkt på bilden eller välja från listan.',
              'Point to a body part for kanji, kana and romaji. Tap the picture or select from the list.',
            )}
          </p>
        </div>
        {completed && <span className="lesson-complete-badge">{t('✓ Lektion klar', '✓ Lesson complete')}</span>}
      </section>
      <section className="body-map-card" aria-labelledby="body-map-title">
        <div className="body-map-heading">
          <div>
            <span className="eyebrow">{t('PEKA ELLER HÅLL PEKAREN ÖVER', 'TAP OR HOVER')}</span>
            <h2 id="body-map-title">{t('Utforska kroppen', 'Explore the body')}</h2>
            <p>
              {t(
                'Tryck eller använd Tab och Enter för att välja en kroppsdel.',
                'Tap or use Tab and Enter to choose a body part.',
              )}
            </p>
          </div>
          <div className="body-view-tabs" role="group" aria-label={t('Välj vy', 'Choose view')}>
            <button
              type="button"
              aria-pressed={view === 'front'}
              className={view === 'front' ? 'active' : ''}
              onClick={() => {
                setView('front')
                setSelectedId('head')
              }}
            >
              {t('Framifrån', 'Front')}
            </button>
            <button
              type="button"
              aria-pressed={view === 'back'}
              className={view === 'back' ? 'active' : ''}
              onClick={() => {
                setView('back')
                setSelectedId('back')
              }}
            >
              {t('Bakifrån', 'Back')}
            </button>
          </div>
        </div>
        <div className="body-map-content">
          <div className="body-map-stage">
            <BodySilhouette view={view} selectedId={selected.id} onHighlight={selectPart} onActivate={activatePart} />
          </div>
          <aside className="body-word-card" aria-live="polite">
            <span className="eyebrow">{t('KROPPSDEL', 'BODY PART')}</span>
            <strong className="body-word-kanji" lang="ja">
              {selected.kanji}
            </strong>
            <span className="body-word-kana" lang="ja">
              {selected.kana}
            </span>
            <span className="body-word-romaji">{selected.romaji}</span>
            <span className="body-word-meaning">{selected.meaning}</span>
            <button className="audio-button" type="button" onClick={() => speakJapanese(selected.kana)}>
              ◖))) <span>{t('Lyssna', 'Listen')}</span>
            </button>
          </aside>
        </div>
        <ul className="body-parts-list" aria-label={t('Välj en kroppsdel', 'Choose a body part')}>
          {bodyParts.map((part) => (
            <li key={part.id}>
              <button
                type="button"
                className={`${selected.id === part.id ? 'active ' : ''}${explored.includes(part.id) ? 'explored' : ''}`}
                onMouseEnter={() => selectPart(part)}
                onFocus={() => selectPart(part)}
                onClick={() => {
                  selectPart(part)
                  activatePart(part)
                }}
              >
                <span lang="ja">{part.kanji}</span> <span>{part.meaning}</span>
                {explored.includes(part.id) && <span aria-label={t('utforskad', 'explored')}>✓</span>}
              </button>
            </li>
          ))}
        </ul>
        {error && <p role="status">{error}</p>}
        <Link className="button button-primary" to="/practice/body-parts">
          {t('Testa dig själv', 'Quiz yourself')}
        </Link>
        <p className="body-map-tip">
          {t(
            'Romaji är ett uttalsstöd. Försök först läsa kana-tecknen, och använd lyssningsknappen för att höra ett exempel.',
            'Try reading the kana before checking the romaji. Press listen for an example.',
          )}
        </p>
      </section>
    </main>
  )
}

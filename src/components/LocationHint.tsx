import { spatialTerms } from '../data/curriculum'
import { t } from '../lib/language'

const positions: Record<string, [number, number]> = {
  above: [120, 21],
  below: [120, 99],
  right: [190, 60],
  left: [50, 60],
  'in-front': [120, 78],
  behind: [120, 39],
  inside: [120, 60],
  outside: [55, 60],
  'next-to': [162, 60],
  near: [177, 60],
  far: [218, 60],
  between: [120, 60],
}

export default function LocationHint({ cardId }: { cardId: string }) {
  const term = spatialTerms.find((term) => 'n5-directions-' + term.id === cardId)
  if (!term) return null
  const [x, y] = positions[term.id]
  const dot = <circle cx={x} cy={y} r="13" fill="#e96542" stroke="#fff" strokeWidth="2" />
  return (
    <div className="location-hint">
      <svg viewBox="0 0 240 120" aria-label={term.meaning} role="img">
        {term.id === 'behind' && dot}
        {(term.id === 'between' ? [60, 180] : [term.id === 'far' ? 36 : 120]).map((center) => (
          <rect
            key={center}
            x={center - 23}
            y="37"
            width="46"
            height="46"
            rx="8"
            stroke="#246551"
            strokeWidth="3"
            fill={term.id === 'inside' || term.id === 'outside' ? 'none' : '#76b99f'}
          />
        ))}
        {term.id !== 'behind' && dot}
      </svg>
      <details>
        <summary>{t('Lägesord', 'Location hint')}</summary>
        {term.kanji} · {term.kana} · {term.romaji}
      </details>
    </div>
  )
}

import { explanations } from '../data/VerbFormExplanations'
import ReturnToMenu from './ReturnToMenu'

type Mode = 'te' | 'ta' | 'nai'

export default function VerbFormExplanation({ mode }: { mode: Mode }) {
  const explanation = explanations[mode]

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', fontFamily: 'sans-serif', padding: '0 1rem' }}>
      <ReturnToMenu />
      <h1>{explanation.title}</h1>

      <div style={{ marginBottom: '1.5rem', lineHeight: 1.6 }}>
        <p>{explanation.intro}</p>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <h2>Användningsområden</h2>
        <ul>
          {explanation.usage.map((use, idx) => (
            <li key={idx}>{use}</li>
          ))}
        </ul>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <h2>Ichidan-verb (る-verb)</h2>
        <p>
          <strong>Regel:</strong> {explanation.ichidanRule}
        </p>
        <p>
          <strong>Exempel:</strong> {explanation.ichidanExample}
        </p>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <h2>Godan-verb (う-verb)</h2>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            border: '1px solid #ddd',
          }}
        >
          <thead>
            <tr style={{ backgroundColor: '#f0f0f0' }}>
              <th style={{ padding: '0.5rem', border: '1px solid #ddd', textAlign: 'left' }}>
                Ändelse
              </th>
              <th style={{ padding: '0.5rem', border: '1px solid #ddd', textAlign: 'left' }}>
                Blir
              </th>
              <th style={{ padding: '0.5rem', border: '1px solid #ddd', textAlign: 'left' }}>
                Exempel
              </th>
            </tr>
          </thead>
          <tbody>
            {explanation.godanRules.map((rule, idx) => (
              <tr key={idx}>
                <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>{rule.ending}</td>
                <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>{rule.becomes}</td>
                <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>{rule.example}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <h2>Oregelbundna verb</h2>
        <ul>
          {explanation.irregulars.map((irregular, idx) => (
            <li key={idx}>
              {irregular.verb} → {irregular.result}
            </li>
          ))}
        </ul>
      </div>

      {explanation.specialNote && (
        <div style={{ backgroundColor: '#fffacd', padding: '1rem', borderRadius: '4px' }}>
          <strong>Särskild anmärkning:</strong> {explanation.specialNote}
        </div>
      )}
    </div>
  )
}
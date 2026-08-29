import { useState } from 'react'
import VerbFormExplanation from '../components/VerbFormExplanation'
import VerbFormTraining from '../components/VerbFormTraining'

type Mode = 'te' | 'ta' | 'nai'
type Tab = 'explanation' | 'quiz'

export default function VerbFormPage({ mode }: { mode: Mode }) {
  const [tab, setTab] = useState<Tab>('explanation')

  const tabStyle = (active: boolean): React.CSSProperties => ({
    padding: '0.6rem 1.2rem',
    border: 'none',
    borderBottom: active ? '3px solid #333' : '3px solid transparent',
    background: 'none',
    fontSize: '1rem',
    fontWeight: active ? 'bold' : 'normal',
    cursor: 'pointer',
    color: active ? '#000' : '#888',
  })

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          borderBottom: '1px solid #eee',
          fontFamily: 'sans-serif',
        }}
      >
        <button style={tabStyle(tab === 'explanation')} onClick={() => setTab('explanation')}>
          Förklaring
        </button>
        <button style={tabStyle(tab === 'quiz')} onClick={() => setTab('quiz')}>
          Öva
        </button>
      </div>

      {tab === 'explanation' ? <VerbFormExplanation mode={mode} /> : <VerbFormTraining mode={mode} />}
    </div>
  )
}
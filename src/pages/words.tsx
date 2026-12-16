import { useEffect, useState } from 'react'
import ReturnToMenu from '../components/ReturnToMenu'
import { supabase } from '../supabaseClient'

type WordRow = {
  id: number
  japanese: string
  romaji: string
  answer: string
}

function normalize(text: string) {
  return text.trim().toLowerCase()
}

export default function Words() {
  const [words, setWords] = useState<WordRow[]>([])
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [checked, setChecked] = useState<Record<number, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  // Hämta orden från databasen när sidan laddas
  useEffect(() => {
    const fetchWords = async () => {
      const { data, error } = await supabase
        .from('words')
        .select('id, japanese, romaji, answer')
        .order('id', { ascending: true })
        .limit(3)

      if (error) {
        setErrorMessage(`Kunde inte hämta orden: ${error.message}`)
      } else if (data) {
        setWords(data)
      }
      setLoading(false)
    }

    fetchWords()
  }, [])

  const handleChange = (wordId: number, value: string) => {
    if (checked[wordId]) return
    setAnswers((prev) => ({ ...prev, [wordId]: value }))
  }

  const handleCheck = async (word: WordRow) => {
    const userAnswer = answers[word.id] || ''
    if (checked[word.id] || !userAnswer.trim() || saving) return
    const isCorrect = normalize(userAnswer) === normalize(word.answer)

    setChecked((prev) => ({ ...prev, [word.id]: true }))
    setSaving(true)
    setErrorMessage('')

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError) throw userError
      if (!user) return

      const { data: existing, error: lookupError } = await supabase
        .from('user_progress')
        .select('id, correct_count, incorrect_count')
        .eq('user_id', user.id)
        .eq('word_id', word.id)
        .maybeSingle()
      if (lookupError) throw lookupError

      const { error: saveError } = existing
        ? await supabase.from('user_progress').update({
            correct_count: existing.correct_count + (isCorrect ? 1 : 0),
            incorrect_count: existing.incorrect_count + (isCorrect ? 0 : 1),
            last_reviewed: new Date().toISOString(),
          }).eq('id', existing.id)
        : await supabase.from('user_progress').insert({
            user_id: user.id,
            word_id: word.id,
            correct_count: isCorrect ? 1 : 0,
            incorrect_count: isCorrect ? 0 : 1,
          })
      if (saveError) throw saveError
    } catch (error) {
      setErrorMessage(`Svaret kontrollerades, men framsteget kunde inte sparas: ${error instanceof Error ? error.message : 'okänt fel'}`)
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setAnswers({})
    setChecked({})
    setErrorMessage('')
  }

  if (loading) return <p>Laddar ord...</p>

  return (
    <div style={{ maxWidth: 400, margin: '2rem auto', fontFamily: 'sans-serif' }}>
      <ReturnToMenu />
      <h1>Översätt orden</h1>
      {errorMessage && <p role="status" style={{ color: '#984b38', marginBottom: '1rem' }}>{errorMessage}</p>}
      {words.length === 0 && !errorMessage && <p>Inga övningsord finns i ordlistan ännu.</p>}

      {words.map((word) => {
        const userAnswer = answers[word.id] || ''
        const isChecked = checked[word.id]
        const isCorrect = normalize(userAnswer) === normalize(word.answer)

        return (
          <div key={word.id} style={{ marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '2rem' }}>{word.japanese}</div>
            <div style={{ color: '#888', marginBottom: '0.5rem' }}>{word.romaji}</div>
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => handleChange(word.id, e.target.value)}
              placeholder="Skriv översättning..."
              disabled={isChecked || saving}
              onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); void handleCheck(word) } }}
              style={{
                padding: '0.5rem',
                width: '100%',
                boxSizing: 'border-box',
                border: isChecked
                  ? `2px solid ${isCorrect ? 'green' : 'red'}`
                  : '1px solid #ccc',
              }}
            />
            {isChecked && !isCorrect && (
              <div style={{ color: 'red', fontSize: '0.9rem' }}>
                Rätt svar: {word.answer}
              </div>
            )}
            <button onClick={() => void handleCheck(word)} disabled={isChecked || !userAnswer.trim() || saving} style={{ marginTop: '0.5rem' }}>
              {isChecked ? 'Kontrollerat' : 'Kolla svar'}
            </button>
          </div>
        )
      })}

      <button onClick={handleReset}>Börja om</button>
      {saving && <p style={{ color: '#888' }}>Sparar...</p>}
    </div>
  )
}
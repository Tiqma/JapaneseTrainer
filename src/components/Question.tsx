import LocationHint from './LocationHint'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Bookmark, Headphones, Volume2 } from 'lucide-react'
import { ambiguousReadings, studyCards, wordById } from '../data/wordlist'
import { skillLabels, type LearningCard } from '../data/curriculum'
import { getLearnerProgress, toggleSaved } from '../lib/learningProgress'
import type { AnswerMode } from '../hooks/useAnswerMode'
import { isAcceptedAnswer } from '../lib/answerGrading'
import { useSpeech } from '../hooks/useSpeech'
import { t } from '../lib/language'

import { shuffle } from '../lib/shuffle'

function options(card: LearningCard, pool: LearningCard[]) {
  const matches = (entry: LearningCard) =>
    entry.skill === card.skill &&
    entry.optionGroup === card.optionGroup &&
    !isAcceptedAnswer(entry.answer, card.answer, card.accepted) &&
    !isAcceptedAnswer(card.answer, entry.answer, entry.accepted)
  const distractors = new Set(
    [...shuffle(pool.filter(matches)), ...shuffle(studyCards.filter(matches))].map((c) => c.answer),
  )
  return shuffle([card.answer, ...Array.from(distractors).slice(0, 3)])
}

function speechText(card: LearningCard) {
  if ((card.frontLanguage && card.frontLanguage !== 'ja') || card.front.includes('＿')) return ''
  return card.audio || card.front.match(/（(.+?)）/)?.[1] || card.front
}

export default function Question({
  mode,
  setMode,
  card,
  pool,
  result,
  onCheck,
  onNext,
  last,
  listening,
  setListening,
}: {
  mode: AnswerMode
  setMode: (mode: AnswerMode) => void
  card: LearningCard
  pool: LearningCard[]
  result?: boolean
  onCheck: (right: boolean) => void
  onNext: () => void
  last: boolean
  listening: boolean
  setListening: (v: boolean) => void
}) {
  const word = wordById.get(card.id)
  const checked = result !== undefined
  const [typed, setTyped] = useState('')
  const [chosen, setChosen] = useState('')
  const [tiles, setTiles] = useState<number[]>([])
  const [saved, setSaved] = useState(() => getLearnerProgress().saved.includes(card.id))
  const [pieces] = useState(() => {
    const source = card.tokens ?? []
    const mixed = shuffle(source)
    if (mixed.join('') === source.join('')) mixed.reverse()
    return mixed
  })
  const [choices] = useState(() => options(card, pool))
  const building = pieces.length > 0 && mode === 'type'
  const value = mode === 'choose' && choices.length > 1 ? chosen : typed
  const input = useRef<HTMLInputElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const { speak, error, supported } = useSpeech()
  const audio = speechText(card)
  const canListen = audio && !['kanji', 'forms'].includes(card.optionGroup ?? '') && supported
  const hidden = canListen && listening && !checked && !error && !ambiguousReadings.has(audio)
  useEffect(() => {
    if (checked) next.current?.focus({ preventScroll: true })
    else input.current?.focus({ preventScroll: true })
  }, [mode, checked])
  useEffect(() => {
    if (hidden) speak(audio)
  }, [hidden, audio, speak])
  function check() {
    if (!checked && value.trim()) onCheck(isAcceptedAnswer(value, card.answer, card.accepted))
  }
  return (
    <section className="quiz">
      <div className="line">
        <span className="eyebrow">{word?.topic ?? skillLabels[card.skill]}</span>
        <div className="tools">
          {canListen && (
            <button aria-pressed={listening} onClick={() => setListening(!listening)}>
              <Headphones size={17} />
              {t('Ljud först', 'Audio first')}
            </button>
          )}
          <button
            className="icon-btn"
            aria-label={t('Spara kort', 'Save card')}
            aria-pressed={saved}
            onClick={() => setSaved(toggleSaved(card.id))}
          >
            <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
      {card.optionGroup === 'directions' && <LocationHint cardId={card.id} />}
      <div className="cue">
        <h2
          className={card.front.length <= 2 && !hidden ? 'large' : ''}
          lang={hidden ? undefined : (card.frontLanguage ?? 'ja')}
        >
          {hidden ? t('Lyssna…', 'Listen…') : card.front}
        </h2>
        {audio && (canListen || checked) && (
          <button className="icon-btn" aria-label={t('Lyssna', 'Listen')} onClick={() => speak(audio)}>
            <Volume2 size={21} />
          </button>
        )}
      </div>
      {word && !hidden && !checked && (
        <p className="word-reading">
          {word.reading !== word.front && word.reading + ' · '}
          {word.romaji}
        </p>
      )}
      {error && <p role="status">{error}</p>}
      <p id="prompt">{card.prompt}</p>
      <div className="answer-mode">
        <button
          disabled={checked}
          className={'mode-button ' + (mode === 'type' ? 'active' : '')}
          onClick={() => setMode('type')}
        >
          {pieces.length ? t('Bygg eller skriv', 'Build or type') : t('Skriv själv', 'Type')} <kbd>Alt+1</kbd>
        </button>
        {choices.length > 1 && (
          <button
            disabled={checked}
            className={'mode-button ' + (mode === 'choose' ? 'active' : '')}
            onClick={() => setMode('choose')}
          >
            {t('Välj svar', 'Choices')} <kbd>Alt+2</kbd>
          </button>
        )}
      </div>
      {mode === 'choose' && choices.length > 1 ? (
        <div className="answer-options">
          {choices.map((choice) => (
            <button
              key={choice}
              disabled={checked}
              aria-pressed={chosen === choice}
              className={
                'answer-option ' +
                (checked && choice === card.answer
                  ? 'answer-correct'
                  : checked && chosen === choice
                    ? 'answer-wrong'
                    : '')
              }
              onClick={() => setChosen(choice)}
            >
              {choice}
            </button>
          ))}
        </div>
      ) : (
        <>
          {building && (
            <div className="tiles">
              {pieces.map((piece, i) => (
                <button
                  key={i}
                  lang="ja"
                  disabled={checked || tiles.includes(i)}
                  onClick={() => {
                    setTiles([...tiles, i])
                    setTyped((tiles.length ? typed : '') + piece)
                  }}
                >
                  {piece}
                </button>
              ))}
              <button
                disabled={checked || !typed}
                onClick={() => {
                  setTyped('')
                  setTiles([])
                }}
              >
                {t('Rensa', 'Clear')}
              </button>
            </div>
          )}
          <label className="answer-input-label">
            <input
              ref={input}
              aria-label={t('Ditt svar', 'Your answer')}
              aria-describedby="prompt"
              disabled={checked}
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value)
                setTiles([])
              }}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.nativeEvent.isComposing && event.nativeEvent.keyCode !== 229) {
                  event.preventDefault()
                  check()
                }
              }}
              placeholder={t('Ditt svar…', 'Your answer…')}
            />
          </label>
        </>
      )}
      {checked && (
        <div role="status" className={'answer-feedback ' + (result ? 'feedback-correct' : 'feedback-wrong')}>
          <strong>
            {result ? t('Rätt! ', 'Correct! ') : t('Modellsvar · ', 'Model answer · ')}
            {card.answer}
          </strong>
          <p>{card.explanation}</p>
          {(card.example || !audio || card.optionGroup === 'forms') && (
            <button
              className="text-link"
              onClick={() =>
                speak(
                  card.example ||
                    (card.front.includes('＿') ? card.front.split('（')[0].replace('＿', card.answer) : card.answer),
                )
              }
            >
              <Volume2 size={16} /> {t('Lyssna på exemplet', 'Hear example')}
            </button>
          )}
        </div>
      )}
      <div className="question-footer">
        {checked ? (
          <>
            <span>
              {result ? t('Bra jobbat!', 'Well done!') : t('Kommer tillbaka om 10 min', 'Due again in 10 min')}
            </span>
            <button ref={next} className="button button-primary" onClick={onNext}>
              {last ? t('Avsluta', 'Finish') : t('Nästa kort', 'Next card')}
              <ArrowRight size={17} />
            </button>
          </>
        ) : (
          <>
            <button className="text-link" onClick={() => onCheck(false)}>
              {t('Vet inte', 'I don’t know')}
            </button>
            <button className="button button-primary" disabled={!value.trim()} onClick={check}>
              {t('Kolla svar', 'Check answer')}
            </button>
          </>
        )}
      </div>
    </section>
  )
}

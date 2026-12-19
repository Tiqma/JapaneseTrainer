import { allLearningCards, type LearningCard } from './curriculum'
import groups from './wordlist.json'
import { t } from '../lib/language'
import { normalizeAnswer } from '../lib/answerGrading'

// Adapted from JMdict © EDRDG, CC BY-SA 4.0. See README for the data licence.
// Rows contain a JMdict ID, headword, kana, romaji, word class and one or more English answers.
export const wordTopics = groups.map(({ id, topic }) => ({ id: 'words-' + id, topic }))
export const wordCards = groups.flatMap(({ id, topic, words }) =>
  words.map(([seq, front, reading, romaji, kind, answer, ...aliases]) => {
    const meanings = [answer, ...aliases]
    const accepted = meanings.flatMap((meaning) => {
      if (kind === 'verb') return [meaning, meaning.replace(/^to /, '')]
      if (kind === 'noun') return [meaning, 'the ' + meaning, (/^[aeiou]/i.test(meaning) ? 'an ' : 'a ') + meaning]
      return [meaning]
    })
    return {
      id: 'jmdict-' + seq,
      optionGroup: 'words-' + id,
      skill: 'vocabulary',
      front,
      topic,
      reading,
      romaji,
      kind,
      audio: reading,
      prompt: t('Vad betyder ordet på engelska?', 'What does this word mean in English?'),
      answer,
      meanings,
      accepted,
      explanation: [reading, romaji, kind, ...aliases.slice(0, 2)].join(' · '),
    } satisfies LearningCard & { topic: string; romaji: string; kind: string; meanings: string[] }
  }),
)

export const wordById = new Map(wordCards.map((card) => [card.id, card]))
export const studyCards = [...allLearningCards, ...wordCards]
export const courseWords = allLearningCards.filter(
  (c) =>
    (c.skill === 'vocabulary' && !c.frontLanguage && c.optionGroup !== 'driving-directions') ||
    c.optionGroup === 'kanji',
)

// In audio-first mode, show the spelling when sound alone would leave the answer ambiguous.
const readings = new Set<string>()
export const ambiguousReadings = new Set<string>()
for (const card of [...courseWords, ...wordCards]) {
  const reading = card.audio || card.front.match(/（(.+?)）/)?.[1] || card.front
  if (readings.has(reading)) ambiguousReadings.add(reading)
  readings.add(reading)
}

export function searchKey(text: string) {
  return normalizeAnswer(text)
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96))
    .replace(/'/g, '')
}

export function searchWords(cards: LearningCard[], text: string) {
  const query = searchKey(text)
  if (!query) return cards
  const exact: LearningCard[] = []
  const partial: LearningCard[] = []
  for (const card of cards) {
    const word = wordById.get(card.id)
    const fields = [card.front.split('（')[0], card.reading, card.answer, ...(word?.meanings ?? card.accepted ?? [])]
    if (word) fields.push(word.romaji, word.romaji.replace(/oo/g, 'ou'))
    const keys = fields.filter((value) => value !== undefined).map(searchKey)
    if (keys.includes(query)) exact.push(card)
    else if (
      keys.some((key) => key.includes(query)) ||
      searchKey(card.front).includes(query) ||
      searchKey(word?.topic ?? card.explanation).includes(query)
    )
      partial.push(card)
  }
  return [...exact, ...partial]
}

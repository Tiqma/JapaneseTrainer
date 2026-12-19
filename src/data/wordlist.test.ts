import { expect, it } from 'vitest'
import { isAcceptedAnswer } from '../lib/answerGrading'
import { ambiguousReadings, courseWords, searchWords, studyCards, wordCards, wordTopics } from './wordlist'

it('adds 25 topics of 40 distinct words without duplicating any course headword or ID', () => {
  expect(wordTopics).toHaveLength(25)
  expect(new Set(wordTopics.map((t) => t.id)).size).toBe(25)
  for (const topic of wordTopics) expect(wordCards.filter((c) => c.optionGroup === topic.id)).toHaveLength(40)
  expect(wordCards).toHaveLength(1000)
  expect(new Set(studyCards.map((c) => c.id)).size).toBe(studyCards.length)
  expect(new Set([...courseWords, ...wordCards].map((c) => c.front.split('（')[0].normalize('NFKC'))).size).toBe(1182)
  for (const c of wordCards) {
    expect(c.front).toMatch(/[一-龯ぁ-ヿ]/)
    expect(c.audio).toMatch(/^[ぁ-ヿ]+$/)
    expect(c.romaji).toMatch(/^[a-z']+$/)
    expect(c.answer).toMatch(/[a-z]/i)
    expect(isAcceptedAnswer(c.answer, c.answer, c.accepted)).toBe(true)
  }
})

it('finds spelling, kana, romaji, macrons and English synonyms and ranks exact matches first', () => {
  for (const q of ['冷蔵庫', 'れいぞうこ', 'レイゾウコ', 'REIZOUKO', 'reizōko', 'fridge']) {
    expect(searchWords(wordCards, q)[0].front).toBe('冷蔵庫')
  }
  expect(searchWords(wordCards, 'kōhī')[0].front).toBe('コーヒー')
  expect(searchWords(wordCards, 'rice')[0].front).toBe('米')
  expect(searchWords(wordCards, 'そば')[0].answer).toBe('buckwheat noodles')
  expect(ambiguousReadings.has('はし')).toBe(true)
  expect(ambiguousReadings.has('あし')).toBe(true)
  const walk = searchWords(wordCards, '歩く')[0]
  expect(isAcceptedAnswer('walk', walk.answer, walk.accepted)).toBe(true)
})

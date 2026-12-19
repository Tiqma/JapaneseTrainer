import { describe, expect, it } from 'vitest'
import { bodyParts, drivingCommands, lessonById, spatialTerms } from '../data/curriculum'
import { isAcceptedAnswer, normalizeAnswer } from './answerGrading'

describe('answer grading', () => {
  it('normalizes width, case, punctuation, and spaces while preserving Japanese text', () => {
    expect(normalizeAnswer('  ｺｰﾋｰ！ ')).toBe('コーヒー')
    expect(normalizeAnswer('  Kōhī! ')).toBe('kouhii')
  })

  it('accepts an explicitly taught macron or doubled-vowel spelling', () => {
    expect(isAcceptedAnswer('koohii', 'kōhī', ['koohii', 'kouhii'])).toBe(true)
    expect(isAcceptedAnswer('kōhī', 'kōhī', ['koohii'])).toBe(true)
  })

  it('accepts an alternate valid meaning or kana reading only when declared', () => {
    expect(isAcceptedAnswer('hem', 'hus / hem', ['hus', 'hem'])).toBe(true)
    expect(isAcceptedAnswer('o', 'wo', ['o'])).toBe(true)
    expect(isAcceptedAnswer('wǒ', 'wo')).toBe(false)
  })

  it('provides unique body-map targets with Japanese, kana, romaji, and an English-free Swedish gloss', () => {
    expect(bodyParts.length).toBeGreaterThanOrEqual(12)
    expect(new Set(bodyParts.map((part) => part.id)).size).toBe(bodyParts.length)
    expect(bodyParts.every((part) => part.kanji && part.kana && part.romaji && part.meaning)).toBe(true)
    expect(lessonById('n5-body-parts')?.cards).toHaveLength(bodyParts.length)
  })

  it('provides spatial examples that are linked to the active sentence-practice lesson', () => {
    expect(spatialTerms.map((term) => term.id)).toEqual(
      expect.arrayContaining(['above', 'below', 'right', 'left', 'behind', 'in-front', 'inside', 'outside', 'between']),
    )
    expect(new Set(spatialTerms.map((term) => term.id)).size).toBe(spatialTerms.length)
    expect(lessonById('n5-directions')?.cards).toHaveLength(spatialTerms.length)
    expect(spatialTerms.every((term) => term.example && term.exampleRomaji && term.exampleMeaning)).toBe(true)
  })

  it('provides a short balanced driving route with valid commands for each move', () => {
    expect(drivingCommands).toHaveLength(6)
    expect(drivingCommands.map((command) => command.action)).toEqual([
      'straight',
      'right',
      'straight',
      'left',
      'right',
      'stop',
    ])
    expect(
      drivingCommands.every((command) => command.phrase && command.kana && command.romaji && command.meaning),
    ).toBe(true)
    expect(lessonById('n5-driving-game')?.cards).toHaveLength(drivingCommands.length)
  })
})

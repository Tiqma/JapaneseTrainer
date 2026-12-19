import { expect, it } from 'vitest'
import { lessons, allLearningCards } from './curriculum'
import { courseAreas } from './courseAreas'
import { isAcceptedAnswer } from '../lib/answerGrading'

it('provides 80 distinct lessons with unique, reachable, gradable cards', () => {
  expect(lessons).toHaveLength(80)
  for (const list of [
    lessons.map((l) => l.title),
    lessons.map((l) => l.id),
    allLearningCards.map((c) => c.id),
    allLearningCards.map((c) => [c.front, c.prompt, c.answer].join('|')),
  ]) {
    expect(list.filter((key, i) => list.indexOf(key) !== i)).toEqual([])
  }
  for (const l of lessons) {
    expect(courseAreas.filter((a) => l.unit.startsWith(a.unitPrefix))).toHaveLength(1)
    expect(l.cards.length).toBeGreaterThanOrEqual(4)
    for (const c of l.cards) {
      expect(isAcceptedAnswer(c.answer, c.answer, c.accepted)).toBe(true)
      if (c.tokens) expect(isAcceptedAnswer(c.tokens.join(''), c.answer)).toBe(true)
    }
  }
  console.info(allLearningCards.length, 'cards')
})

it('preserves IDs while translating the complete course into English', async () => {
  const { vi } = await import('vitest')
  vi.resetModules()
  vi.stubGlobal('window', { location: { search: '?lang=en' } })
  try {
    const english = await import('./curriculum')
    expect(english.lessons.map((l) => l.id)).toEqual(lessons.map((l) => l.id))
    expect(english.allLearningCards.map((c) => c.id)).toEqual(allLearningCards.map((c) => c.id))
    expect(new Set(english.lessons.map((l) => l.title)).size).toBe(80)
    expect(new Set(english.allLearningCards.map((c) => [c.front, c.prompt, c.answer].join('|'))).size).toBe(
      allLearningCards.length,
    )
    expect(english.lessonById('n5-greetings')?.cards[0].answer).toBe('water')
    for (const card of english.allLearningCards) {
      expect(card.prompt + ' ' + card.explanation + ' ' + card.answer).not.toMatch(/[äåö]/i)
    }
  } finally {
    vi.unstubAllGlobals()
  }
})

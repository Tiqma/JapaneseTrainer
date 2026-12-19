import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { lessons } from '../data/curriculum'
import {
  completeLesson,
  getDueCards,
  getLearnerProgress,
  getLessonPosition,
  getNextLesson,
  completeConversation,
  editWord,
  toggleSaved,
  practiceCards,
  practiceSession,
  setDailyGoal,
  recordAnswer,
  restoreProgressBackup,
  setLessonPosition,
  startLesson,
} from './learningProgress'

function createStorage() {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value)
    },
    removeItem: (key: string) => {
      values.delete(key)
    },
    clear: () => {
      values.clear()
    },
  }
}

describe('local learner progress', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createStorage())
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-01T10:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('safely falls back when stored progress has malformed nested fields', () => {
    localStorage.setItem(
      'kotoba-learning-progress-v1',
      JSON.stringify({ schemaVersion: 1, cards: null, lessons: null, sessions: 'many' }),
    )
    expect(getLearnerProgress()).toMatchObject({
      cards: {},
      lessons: {},
      sessions: 0,
      streakDays: 0,
      currentLessonId: null,
    })
  })

  it('filters unknown IDs and clamps imported counters from a backup', () => {
    const backup = JSON.stringify({
      schemaVersion: 1,
      cards: {
        'hira-vowels-あ': { attempts: 2, correct: 7, streak: 3, dueAt: 0, lastReviewedAt: 0 },
        'foreign-card': { attempts: 9 },
      },
      lessons: { 'hira-vowels': { startedAt: 10, position: 2, correct: 1, total: 2 }, 'foreign-lesson': {} },
      sessions: 4,
      streakDays: 2,
    })
    expect(restoreProgressBackup(backup)).toBe(true)
    expect(getLearnerProgress().cards['hira-vowels-あ'].correct).toBe(2)
    expect(getLearnerProgress().cards['foreign-card']).toBeUndefined()
    expect(getLearnerProgress().lessons['foreign-lesson']).toBeUndefined()
    expect(restoreProgressBackup('{not json')).toBe(false)
  })

  it('resumes an unfinished lesson at its saved card position', () => {
    startLesson('hira-vowels', 0)
    setLessonPosition('hira-vowels', 3)
    expect(getNextLesson().id).toBe('hira-vowels')
    expect(getLessonPosition('hira-vowels')).toBe(3)
  })

  it('advances to the next lesson only after completion', () => {
    completeLesson('hira-vowels', 4, 5)
    expect(getLearnerProgress().sessions).toBe(1)
    expect(getNextLesson().id).toBe(lessons[1].id)
  })

  it('returns a missed card soon and a recalled card after one day', () => {
    const card = lessons[0].cards[0]
    recordAnswer(card, false)
    expect(getDueCards()).toHaveLength(0)
    vi.advanceTimersByTime(10 * 60 * 1000)
    expect(getDueCards().some((dueCard) => dueCard.id === card.id)).toBe(true)

    localStorage.clear()
    recordAnswer(card, true)
    expect(getDueCards()).toHaveLength(0)
    vi.advanceTimersByTime(24 * 60 * 60 * 1000)
    expect(getDueCards().some((dueCard) => dueCard.id === card.id)).toBe(true)
  })
  it('keeps a missed card due after immediate retries and saves first-attempt results', () => {
    const card = lessons[0].cards[0]
    startLesson(lessons[0].id)
    recordAnswer(card, false, lessons[0].id)
    vi.advanceTimersByTime(60000)
    recordAnswer(card, true)
    expect(getLearnerProgress().lessons[lessons[0].id].results).toEqual([false])
    expect(practiceCards('missed')).toEqual([card])
    vi.advanceTimersByTime(9 * 60000)
    expect(getDueCards()).toEqual([card])
    recordAnswer(card, true)
    expect(practiceCards('missed')).toEqual([])
  })

  it('round-trips saved words, schedule, goal and activity and cleans up deleted words', () => {
    const word = { id: 'custom-123', front: '橋', answer: 'bridge', reading: 'はし', category: 'travel' }
    editWord(word)
    toggleSaved(word.id)
    setDailyGoal(20)
    completeConversation()
    recordAnswer(practiceCards('custom')[0], true)
    const backup = getLearnerProgress()
    localStorage.clear()
    expect(restoreProgressBackup(JSON.stringify(backup))).toBe(true)
    expect(getLearnerProgress()).toEqual(backup)
    expect(practiceCards('saved')).toHaveLength(1)
    vi.advanceTimersByTime(86400000)
    expect(getDueCards()[0].id).toBe(word.id)
    editWord(word, true)
    expect(practiceCards('saved')).toEqual([])
    expect(getDueCards()).toEqual([])
  })

  it('covers an entire word topic in two sessions and retains saved words and review times in backups', () => {
    const first = practiceSession('words-kitchen')
    expect(first).toHaveLength(20)
    first.forEach((card, i) => recordAnswer(card, i !== 0))
    const second = practiceSession('words-kitchen')
    expect(new Set([...first, ...second].map((c) => c.id)).size).toBe(40)
    expect(practiceCards('words')).toHaveLength(1000)
    toggleSaved(first[0].id)
    const backup = JSON.stringify(getLearnerProgress())
    localStorage.clear()
    expect(restoreProgressBackup(backup)).toBe(true)
    expect(practiceCards('saved')).toEqual([first[0]])
    expect(practiceCards('missed')).toEqual([first[0]])
    vi.advanceTimersByTime(600000)
    expect(getDueCards()).toEqual([first[0]])
  })
})

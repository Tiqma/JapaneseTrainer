import { allLearningCards, lessons, type LearningCard, type LearningSkill } from '../data/curriculum'

type CardProgress = {
  attempts: number
  correct: number
  streak: number
  dueAt: number
  lastReviewedAt: number
}

type LessonProgress = { startedAt: number; completedAt?: number; correct: number; total: number; position: number }

export type LearnerProgress = {
  schemaVersion: 1
  cards: Record<string, CardProgress>
  lessons: Record<string, LessonProgress>
  sessions: number
  streakDays: number
  lastStudyDate: string | null
  currentLessonId: string | null
}

const STORAGE_KEY = 'kotoba-learning-progress-v1'
const DAY = 24 * 60 * 60 * 1000
const REVIEW_INTERVALS = [1, 3, 7, 14, 30, 60]
const cardIds = new Set(allLearningCards.map((card) => card.id))
const lessonIds = new Set(lessons.map((lesson) => lesson.id))

function emptyProgress(): LearnerProgress {
  return { schemaVersion: 1, cards: {}, lessons: {}, sessions: 0, streakDays: 0, lastStudyDate: null, currentLessonId: null }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function finiteNumber(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0
}

function nonNegativeInteger(value: unknown) {
  return Math.floor(finiteNumber(value))
}

function sanitizeProgress(parsed: unknown): LearnerProgress | null {
  if (!isRecord(parsed) || parsed.schemaVersion !== 1) return null
  const cards: LearnerProgress['cards'] = {}
  if (isRecord(parsed.cards)) {
    for (const [id, value] of Object.entries(parsed.cards)) {
      if (!cardIds.has(id) || !isRecord(value)) continue
      cards[id] = {
        attempts: nonNegativeInteger(value.attempts),
        correct: Math.min(nonNegativeInteger(value.correct), nonNegativeInteger(value.attempts)),
        streak: nonNegativeInteger(value.streak),
        dueAt: finiteNumber(value.dueAt),
        lastReviewedAt: finiteNumber(value.lastReviewedAt),
      }
    }
  }

  const lessonProgress: LearnerProgress['lessons'] = {}
  if (isRecord(parsed.lessons)) {
    for (const [id, value] of Object.entries(parsed.lessons)) {
      if (!lessonIds.has(id) || !isRecord(value)) continue
      lessonProgress[id] = {
        startedAt: finiteNumber(value.startedAt),
        correct: nonNegativeInteger(value.correct),
        total: nonNegativeInteger(value.total),
        position: nonNegativeInteger(value.position),
        ...(typeof value.completedAt === 'number' && Number.isFinite(value.completedAt) ? { completedAt: value.completedAt } : {}),
      }
    }
  }

  return {
    schemaVersion: 1,
    cards,
    lessons: lessonProgress,
    sessions: nonNegativeInteger(parsed.sessions),
    streakDays: nonNegativeInteger(parsed.streakDays),
    lastStudyDate: typeof parsed.lastStudyDate === 'string' ? parsed.lastStudyDate : null,
    currentLessonId: typeof parsed.currentLessonId === 'string' && lessonIds.has(parsed.currentLessonId) ? parsed.currentLessonId : null,
  }
}

export function getLearnerProgress(): LearnerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyProgress()
    return sanitizeProgress(JSON.parse(raw)) ?? emptyProgress()
  } catch {
    return emptyProgress()
  }
}

export function restoreProgressBackup(raw: string) {
  try {
    const progress = sanitizeProgress(JSON.parse(raw))
    if (!progress) return false
    return save(progress)
  } catch {
    return false
  }
}

function save(progress: LearnerProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    return true
  } catch {
    // Learning still works for this session if storage is unavailable or full.
    return false
  }
}

export function getNextLesson() {
  const progress = getLearnerProgress()
  const active = progress.currentLessonId && lessons.find((entry) => entry.id === progress.currentLessonId && !progress.lessons[entry.id]?.completedAt)
  if (active) return active
  return lessons.find((entry) => !progress.lessons[entry.id]?.completedAt) ?? lessons[0]
}

export function getLessonPosition(lessonId: string) {
  const lesson = lessons.find((entry) => entry.id === lessonId)
  const position = getLearnerProgress().lessons[lessonId]?.position ?? 0
  return Math.max(0, Math.min(position, Math.max((lesson?.cards.length ?? 1) - 1, 0)))
}

export function startLesson(lessonId: string, position = 0) {
  const progress = getLearnerProgress()
  const current = progress.lessons[lessonId]
  progress.lessons[lessonId] = { startedAt: current?.startedAt ?? Date.now(), correct: current?.correct ?? 0, total: current?.total ?? 0, position, ...(current?.completedAt ? { completedAt: current.completedAt } : {}) }
  progress.currentLessonId = lessonId
  save(progress)
}

export function setLessonPosition(lessonId: string, position: number) {
  const progress = getLearnerProgress()
  const current = progress.lessons[lessonId]
  if (!current) return
  current.position = nonNegativeInteger(position)
  progress.currentLessonId = lessonId
  save(progress)
}

function updateStudyStreak(progress: LearnerProgress, now: Date) {
  const today = now.toLocaleDateString('sv-SE')
  const previous = progress.lastStudyDate
  if (previous !== today) {
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).toLocaleDateString('sv-SE')
    progress.streakDays = previous === yesterday ? progress.streakDays + 1 : 1
    progress.lastStudyDate = today
  }
}

export function recordAnswer(card: LearningCard, wasCorrect: boolean) {
  const now = new Date()
  const progress = getLearnerProgress()
  const old = progress.cards[card.id] ?? { attempts: 0, correct: 0, streak: 0, dueAt: 0, lastReviewedAt: 0 }
  const streak = wasCorrect ? old.streak + 1 : 0
  const delay = wasCorrect ? (REVIEW_INTERVALS[Math.min(streak - 1, REVIEW_INTERVALS.length - 1)] ?? 60) * DAY : 10 * 60 * 1000
  progress.cards[card.id] = {
    attempts: old.attempts + 1,
    correct: old.correct + Number(wasCorrect),
    streak,
    dueAt: now.getTime() + delay,
    lastReviewedAt: now.getTime(),
  }
  updateStudyStreak(progress, now)
  save(progress)
}

export function completeLesson(lessonId: string, correct: number, total: number) {
  const progress = getLearnerProgress()
  const old = progress.lessons[lessonId]
  progress.lessons[lessonId] = { startedAt: old?.startedAt ?? Date.now(), completedAt: Date.now(), correct, total, position: 0 }
  progress.sessions += 1
  progress.currentLessonId = null
  save(progress)
}

export function completeReviewSession() {
  const progress = getLearnerProgress()
  progress.sessions += 1
  save(progress)
}

export function getDueCards(limit = 20): LearningCard[] {
  const progress = getLearnerProgress()
  const now = Date.now()
  return allLearningCards
    .filter((card) => progress.cards[card.id] && progress.cards[card.id].dueAt <= now)
    .sort((a, b) => (progress.cards[a.id]?.dueAt ?? 0) - (progress.cards[b.id]?.dueAt ?? 0))
    .slice(0, limit)
}

export function getDueCount() {
  const progress = getLearnerProgress()
  const now = Date.now()
  return allLearningCards.filter((card) => progress.cards[card.id] && progress.cards[card.id].dueAt <= now).length
}

export function getLessonCompletion(lessonId: string) {
  return getLearnerProgress().lessons[lessonId]?.completedAt != null
}

export function getOverallAccuracy() {
  const cards = Object.values(getLearnerProgress().cards)
  const attempts = cards.reduce((sum, card) => sum + card.attempts, 0)
  const correct = cards.reduce((sum, card) => sum + card.correct, 0)
  return attempts ? Math.round((correct / attempts) * 100) : 0
}

export function getSkillStats(): Record<LearningSkill, { learned: number; total: number; accuracy: number }> {
  const progress = getLearnerProgress()
  const skills: LearningSkill[] = ['hiragana', 'katakana', 'reading', 'vocabulary', 'grammar', 'verbs']
  return Object.fromEntries(skills.map((skill) => {
    const cards = allLearningCards.filter((card) => card.skill === skill)
    const practiced = cards.filter((card) => progress.cards[card.id])
    const attempts = practiced.reduce((sum, card) => sum + progress.cards[card.id].attempts, 0)
    const correct = practiced.reduce((sum, card) => sum + progress.cards[card.id].correct, 0)
    return [skill, { learned: practiced.length, total: cards.length, accuracy: attempts ? Math.round(correct / attempts * 100) : 0 }]
  })) as Record<LearningSkill, { learned: number; total: number; accuracy: number }>
}

export function getCompletedLessons() {
  const progress = getLearnerProgress()
  return lessons.filter((entry) => progress.lessons[entry.id]?.completedAt).length
}

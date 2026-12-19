import { t } from './language'
import { studyCards, wordCards, wordById } from '../data/wordlist'
import { shuffle } from './shuffle'
import { lessons, type LearningCard, type LearningSkill } from '../data/curriculum'

type CardProgress = {
  attempts: number
  correct: number
  streak: number
  dueAt: number
  lastReviewedAt: number
}

export type PersonalWord = { id: string; front: string; answer: string; reading: string; category: string }
type LessonProgress = {
  results?: boolean[]
  startedAt: number
  completedAt?: number
  correct: number
  total: number
  position: number
}

export type LearnerProgress = {
  schemaVersion: 1
  dailyGoal: number
  activity: Record<string, number>
  saved: string[]
  words: PersonalWord[]
  conversations: number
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
const cardIds = new Set(studyCards.map((card) => card.id))
const lessonIds = new Set(lessons.map((lesson) => lesson.id))

function emptyProgress(): LearnerProgress {
  return {
    schemaVersion: 1,
    dailyGoal: 10,
    saved: [],
    words: [],
    activity: {},
    conversations: 0,
    cards: {},
    lessons: {},
    sessions: 0,
    streakDays: 0,
    lastStudyDate: null,
    currentLessonId: null,
  }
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
  const words: PersonalWord[] = []
  const ids = new Set(cardIds)
  if (Array.isArray(parsed.words)) {
    for (const word of parsed.words) {
      if (
        !isRecord(word) ||
        typeof word.id !== 'string' ||
        !/^custom-[a-zA-Z0-9-]{1,60}$/.test(word.id) ||
        ids.has(word.id)
      )
        continue
      if (
        typeof word.front !== 'string' ||
        !word.front.trim() ||
        typeof word.answer !== 'string' ||
        !word.answer.trim()
      )
        continue
      words.push({
        id: word.id,
        front: word.front,
        answer: word.answer,
        reading: typeof word.reading === 'string' ? word.reading : '',
        category: typeof word.category === 'string' ? word.category : '',
      })
      ids.add(word.id)
    }
  }
  const saved = Array.isArray(parsed.saved)
    ? [...new Set(parsed.saved.filter((id): id is string => typeof id === 'string' && ids.has(id)))]
    : []
  const activity: Record<string, number> = {}
  if (isRecord(parsed.activity)) {
    for (const [day, value] of Object.entries(parsed.activity)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(day)) activity[day] = nonNegativeInteger(value)
    }
  }
  const cards: LearnerProgress['cards'] = {}
  if (isRecord(parsed.cards)) {
    for (const [id, value] of Object.entries(parsed.cards)) {
      if (!ids.has(id) || !isRecord(value)) continue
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
        results: Array.isArray(value.results)
          ? value.results.slice(0, lessons.find((l) => l.id === id)?.cards.length).map((x) => x === true)
          : [],
        startedAt: finiteNumber(value.startedAt),
        correct: nonNegativeInteger(value.correct),
        total: nonNegativeInteger(value.total),
        position: nonNegativeInteger(value.position),
        ...(typeof value.completedAt === 'number' && Number.isFinite(value.completedAt)
          ? { completedAt: value.completedAt }
          : {}),
      }
    }
  }

  return {
    schemaVersion: 1,
    dailyGoal: [5, 10, 15, 20, 30, 50].includes(Number(parsed.dailyGoal)) ? Number(parsed.dailyGoal) : 10,
    conversations: nonNegativeInteger(parsed.conversations),
    words,
    saved,
    activity,
    cards,
    lessons: lessonProgress,
    sessions: nonNegativeInteger(parsed.sessions),
    streakDays: nonNegativeInteger(parsed.streakDays),
    lastStudyDate: typeof parsed.lastStudyDate === 'string' ? parsed.lastStudyDate : null,
    currentLessonId:
      typeof parsed.currentLessonId === 'string' && lessonIds.has(parsed.currentLessonId)
        ? parsed.currentLessonId
        : null,
  }
}

let memory: string | undefined
export function isTemporary() {
  return memory !== undefined
}

export function getLearnerProgress(): LearnerProgress {
  try {
    const raw = memory ?? localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyProgress()
    return sanitizeProgress(JSON.parse(raw)) ?? emptyProgress()
  } catch {
    return emptyProgress()
  }
}

export function restoreProgressBackup(raw: string) {
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed) || !isRecord(parsed.cards) || !isRecord(parsed.lessons)) return false
    const progress = sanitizeProgress(parsed)
    if (!progress) return false
    const previous = memory
    if (save(progress)) return true
    memory = previous
    return false
  } catch {
    return false
  }
}

function save(progress: LearnerProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    memory = undefined
    return true
  } catch {
    memory = JSON.stringify(progress)
    return false
  }
}

export function getNextLesson() {
  const progress = getLearnerProgress()
  const active = progress.currentLessonId && lessons.find((entry) => entry.id === progress.currentLessonId)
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
  progress.lessons[lessonId] = {
    results: current?.results,
    startedAt: current?.startedAt ?? Date.now(),
    correct: current?.correct ?? 0,
    total: current?.total ?? 0,
    position,
    ...(current?.completedAt ? { completedAt: current.completedAt } : {}),
  }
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

export function recordAnswer(card: LearningCard, wasCorrect: boolean, lessonId?: string) {
  const now = new Date()
  const progress = getLearnerProgress()
  const old = progress.cards[card.id] ?? { attempts: 0, correct: 0, streak: 0, dueAt: 0, lastReviewedAt: 0 }
  // Practising early must not push a scheduled review further into the future.
  const early = wasCorrect && old.dueAt > now.getTime()
  const streak = wasCorrect ? old.streak + Number(!early) : 0
  const delay = wasCorrect
    ? (REVIEW_INTERVALS[Math.min(streak - 1, REVIEW_INTERVALS.length - 1)] ?? 60) * DAY
    : 10 * 60 * 1000
  progress.cards[card.id] = {
    attempts: old.attempts + 1,
    correct: old.correct + Number(wasCorrect),
    streak,
    dueAt: early ? old.dueAt : now.getTime() + delay,
    lastReviewedAt: now.getTime(),
  }
  if (lessonId) {
    const lesson = progress.lessons[lessonId]
    if (lesson) {
      lesson.results ??= []
      lesson.results[lesson.position] = wasCorrect
    }
  }
  countActivity(progress, now)
  save(progress)
}

export function completeLesson(lessonId: string, correct: number, total: number) {
  const progress = getLearnerProgress()
  const old = progress.lessons[lessonId]
  progress.lessons[lessonId] = {
    startedAt: old?.startedAt ?? Date.now(),
    completedAt: Date.now(),
    correct,
    total,
    position: 0,
  }
  progress.sessions += 1
  updateStudyStreak(progress, new Date())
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
  return deck(progress)
    .filter((card) => progress.cards[card.id] && progress.cards[card.id].dueAt <= now)
    .sort((a, b) => (progress.cards[a.id]?.dueAt ?? 0) - (progress.cards[b.id]?.dueAt ?? 0))
    .slice(0, limit)
}

export function getDueCount() {
  const progress = getLearnerProgress()
  const now = Date.now()
  return deck(progress).filter((card) => progress.cards[card.id] && progress.cards[card.id].dueAt <= now).length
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
  return Object.fromEntries(
    skills.map((skill) => {
      const cards = studyCards.filter((card) => card.skill === skill)
      const practiced = cards.filter((card) => progress.cards[card.id])
      const attempts = practiced.reduce((sum, card) => sum + progress.cards[card.id].attempts, 0)
      const correct = practiced.reduce((sum, card) => sum + progress.cards[card.id].correct, 0)
      return [
        skill,
        {
          learned: practiced.length,
          total: cards.length,
          accuracy: attempts ? Math.round((correct / attempts) * 100) : 0,
        },
      ]
    }),
  ) as Record<LearningSkill, { learned: number; total: number; accuracy: number }>
}

export function getCompletedLessons() {
  const progress = getLearnerProgress()
  return lessons.filter((entry) => progress.lessons[entry.id]?.completedAt).length
}

export function dayKey(date = new Date()) {
  return date.toLocaleDateString('sv-SE')
}

function countActivity(progress: LearnerProgress, date: Date) {
  const key = dayKey(date)
  progress.activity[key] = (progress.activity[key] ?? 0) + 1
  updateStudyStreak(progress, date)
}

export function completeConversation() {
  const progress = getLearnerProgress()
  progress.conversations++
  progress.sessions++
  countActivity(progress, new Date())
  save(progress)
}

export function setDailyGoal(goal: number) {
  save({ ...getLearnerProgress(), dailyGoal: goal })
}

export function toggleSaved(id: string) {
  const progress = getLearnerProgress()
  const removing = progress.saved.includes(id)
  progress.saved = removing ? progress.saved.filter((value) => value !== id) : [...progress.saved, id]
  save(progress)
  return !removing
}

export function editWord(word: PersonalWord, remove = false) {
  const progress = getLearnerProgress()
  progress.words = progress.words.filter((w) => w.id !== word.id)
  if (remove) {
    delete progress.cards[word.id]
    progress.saved = progress.saved.filter((id) => id !== word.id)
  } else progress.words.push(word)
  save(progress)
}

export function personalCards(progress: LearnerProgress): LearningCard[] {
  return progress.words.map((word) => ({
    ...word,
    skill: 'vocabulary',
    optionGroup: 'custom',
    prompt: t('Vad betyder ordet?', 'What does it mean?'),
    audio: word.reading && /[ぁ-ヿ]/.test(word.reading) ? word.reading : word.front,
    explanation: [word.front, word.reading, word.answer, word.category].filter(Boolean).join(' · '),
  }))
}

export function deck(progress: LearnerProgress) {
  return [...studyCards, ...personalCards(progress)]
}

export function practiceCards(focus: string) {
  const progress = getLearnerProgress()
  if (focus === 'words') return wordCards
  const word = wordById.get(focus)
  if (word) return [word]
  const pool = deck(progress)
  if (focus === 'saved') return pool.filter((c) => progress.saved.includes(c.id))
  if (focus === 'custom') return personalCards(progress)
  if (focus === 'missed')
    return pool
      .filter((c) => progress.cards[c.id]?.streak === 0)
      .sort((a, b) => progress.cards[a.id].lastReviewedAt - progress.cards[b.id].lastReviewedAt)
  return pool.filter((c) => c.skill === focus || c.optionGroup === focus)
}

export function practiceSession(focus: string) {
  const shuffled = shuffle(practiceCards(focus))
  if (focus === 'words' || focus.startsWith('words-')) {
    const { cards } = getLearnerProgress()
    // Stable sort keeps unseen words in random order, then revisits the earliest due.
    shuffled.sort((a, b) => (cards[a.id]?.dueAt ?? -1) - (cards[b.id]?.dueAt ?? -1))
  }
  return shuffled.slice(0, 20)
}

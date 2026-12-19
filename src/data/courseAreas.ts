import { t } from '../lib/language'

export const courseAreas = [
  {
    id: 'hiragana',
    title: t('Hiragana & läsning', 'Hiragana & reading'),
    shortTitle: 'Hiragana',
    symbol: 'あ',
    subtitle: t('Skriftsystem', 'Writing system'),
    description: t(
      'Lär dig tecknen i små grupper och läs dina första ord.',
      'Meet the characters in small groups and read your first words.',
    ),
    unitPrefix: 'ひらがな',
    tone: 'sakura',
  },
  {
    id: 'katakana',
    title: t('Katakana & lånord', 'Katakana & loanwords'),
    shortTitle: 'Katakana',
    symbol: 'ア',
    subtitle: t('Skriftsystem', 'Writing system'),
    description: t(
      'Läs lånord och namn och öva på långa vokaler.',
      'Read loanwords and names and practise long vowels.',
    ),
    unitPrefix: 'カタカナ',
    tone: 'mint',
  },
  {
    id: 'vocabulary',
    title: t('Ord i vardagen', 'Everyday vocabulary'),
    shortTitle: t('Ordförråd', 'Vocabulary'),
    symbol: '言',
    subtitle: t('Ord & kanji', 'Words & kanji'),
    description: t(
      'Lär dig ord, läsningar och kanji i vardagliga situationer.',
      'Learn words, readings and kanji in everyday situations.',
    ),
    unitPrefix: 'ことば',
    tone: 'sand',
  },
  {
    id: 'grammar',
    title: t('Grammatik & verb', 'Grammar & verbs'),
    shortTitle: t('Grammatik', 'Grammar'),
    symbol: '文',
    subtitle: t('Ungefär N5', 'Approx. N5'),
    description: t(
      'Bygg meningar, böj verb och läs korta samtal.',
      'Build sentences, conjugate verbs and read short conversations.',
    ),
    unitPrefix: '文法',
    tone: 'lavender',
  },
] as const
export type CourseAreaId = (typeof courseAreas)[number]['id']

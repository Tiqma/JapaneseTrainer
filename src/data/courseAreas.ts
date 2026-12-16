export type CourseAreaId = 'hiragana' | 'katakana' | 'vocabulary' | 'grammar'

export const courseAreas: Array<{
  id: CourseAreaId
  title: string
  shortTitle: string
  symbol: string
  subtitle: string
  description: string
  unitPrefix: string
  tone: string
}> = [
  {
    id: 'hiragana', title: 'Hiragana & läsning', shortTitle: 'Hiragana', symbol: 'あ',
    subtitle: 'Skriftsystem · grund', description: 'Lär tecknen i små grupper och börja läsa hela ord tidigt.', unitPrefix: 'ひらがな', tone: 'sakura',
  },
  {
    id: 'katakana', title: 'Katakana & lånord', shortTitle: 'Katakana', symbol: 'ア',
    subtitle: 'Skriftsystem · grund', description: 'Känn igen katakana och läs vanliga lånord med långa ljud.', unitPrefix: 'カタカナ', tone: 'mint',
  },
  {
    id: 'vocabulary', title: 'Ord i vardagen', shortTitle: 'Ordförråd', symbol: '言',
    subtitle: 'Ord · grund', description: 'Bygg användbart ordförråd med ord, läsningar och sammanhang.', unitPrefix: 'ことば', tone: 'lavender',
  },
  {
    id: 'grammar', title: 'Grammatik & verb', shortTitle: 'Grammatik', symbol: '文',
    subtitle: 'Grammatik · ungefär N5', description: 'Lär meningar och verbformer som mönster, inte fristående regler.', unitPrefix: '文法', tone: 'sand',
  },
]

export type ConjugationRule = {
  ending: string
  becomes: string
  example: string
}

export type FormExplanation = {
  title: string
  intro: string
  usage: string[]
  ichidanRule: string
  ichidanExample: string
  godanRules: ConjugationRule[]
  irregulars: { verb: string; result: string }[]
  specialNote?: string
}

export const explanations: Record<'te' | 'ta' | 'nai', FormExplanation> = {
  te: {
    title: 'Te-formen (て形)',
    intro:
      'Te-formen kopplar ofta ihop handlingar och ingår i flera grammatiska mönster. Formen i sig uttrycker inte en pågående handling; till exempel bildar ている ett eget mönster.',
    usage: [
      'Koppla ihop handlingar: "食べて、寝た" = "Jag åt och (sen) sov"',
      'Informell uppmaning: "見て！" = "Titta!"; en artig begäran använder ofta "見てください"',
      'Mönstret ている: "見ている" kan betyda "tittar just nu"; betydelsen beror på verb och sammanhang',
    ],
    ichidanRule: 'Ta bort る, lägg till て',
    ichidanExample: '食べる (taberu) → 食べて (tabete)',
    godanRules: [
      { ending: 'う, つ, る', becomes: 'って', example: '買う → 買って, 待つ → 待って, 作る → 作って' },
      { ending: 'む, ぶ, ぬ', becomes: 'んで', example: '飲む → 飲んで, 遊ぶ → 遊んで, 死ぬ → 死んで' },
      { ending: 'く', becomes: 'いて', example: '書く → 書いて' },
      { ending: 'ぐ', becomes: 'いで', example: '泳ぐ → 泳いで' },
      { ending: 'す', becomes: 'して', example: '話す → 話して' },
    ],
    irregulars: [
      { verb: 'する (suru)', result: 'して (shite)' },
      { verb: '来る (kuru)', result: '来て (kite)' },
      { verb: '行く (iku)', result: '行って (itte) — undantag bland godan-verb' },
    ],
  },
  ta: {
    title: 'Ta-formen (た形) — dåtid',
    intro:
      'Ta-formen är den vanliga/informella dåtidsformen. Den bildas exakt likadant som te-formen, men med た istället för て.',
    usage: [
      '"Jag gjorde/gick/åt..." — enkel förfluten tid: "食べた" = "(jag) åt"',
      'Baseras på samma mönster som te-formen — om du kan te-formen kan du enkelt bilda ta-formen',
      'Används ofta i informellt tal och när man berättar vad som hänt',
    ],
    ichidanRule: 'Ta bort る, lägg till た',
    ichidanExample: '食べる (taberu) → 食べた (tabeta)',
    godanRules: [
      { ending: 'う, つ, る', becomes: 'った', example: '買う → 買った, 待つ → 待った, 作る → 作った' },
      { ending: 'む, ぶ, ぬ', becomes: 'んだ', example: '飲む → 飲んだ, 遊ぶ → 遊んだ, 死ぬ → 死んだ' },
      { ending: 'く', becomes: 'いた', example: '書く → 書いた' },
      { ending: 'ぐ', becomes: 'いだ', example: '泳ぐ → 泳いだ' },
      { ending: 'す', becomes: 'した', example: '話す → 話した' },
    ],
    irregulars: [
      { verb: 'する (suru)', result: 'した (shita)' },
      { verb: '来る (kuru)', result: '来た (kita)' },
      { verb: '行く (iku)', result: '行った (itta) — undantag bland godan-verb' },
    ],
    specialNote:
      'Tips: te-formens ändelse (て/で) blir alltid た/だ i ta-formen. Samma mönster, bara ett annat sista tecken.',
  },
  nai: {
    title: 'Nai-formen (ない形) — negation',
    intro:
      'Nai-formen är en vardaglig nekad verbform: den säger att handlingen inte görs. Den är inte en allmän negation för substantiv eller adjektiv. Godan-verb växlar här från う-ljud till motsvarande あ-ljud.',
    usage: [
      'Nekat verb: 食べない (tabenai) = "äter inte / kommer inte att äta"; subjekt och tid förstås ofta av sammanhanget',
      'Artig negation bildas separat med ません (t.ex. 食べません), men nai-formen är grunden för fler avancerade böjningar',
    ],
    ichidanRule: 'Ta bort る, lägg till ない',
    ichidanExample: '食べる (taberu) → 食べない (tabenai)',
    godanRules: [
      { ending: 'う → わ', becomes: 'わない', example: '買う → 買わない' },
      { ending: 'く → か', becomes: 'かない', example: '書く → 書かない' },
      { ending: 'ぐ → が', becomes: 'がない', example: '泳ぐ → 泳がない' },
      { ending: 'す → さ', becomes: 'さない', example: '話す → 話さない' },
      { ending: 'つ → た', becomes: 'たない', example: '待つ → 待たない' },
      { ending: 'ぬ → な', becomes: 'なない', example: '死ぬ → 死なない' },
      { ending: 'む → ま', becomes: 'まない', example: '飲む → 飲まない' },
      { ending: 'ぶ → ば', becomes: 'ばない', example: '遊ぶ → 遊ばない' },
      { ending: 'る → ら', becomes: 'らない', example: '作る → 作らない' },
    ],
    irregulars: [
      { verb: 'する (suru)', result: 'しない (shinai)' },
      { verb: '来る (kuru)', result: '来ない (konai) — OBS: läsningen ändras från ku till ko!' },
      { verb: '行く (iku)', result: '行かない (ikanai) — helt regelbunden här, till skillnad från te/ta-formen' },
    ],
    specialNote:
      'Regel att komma ihåg: för godan-verb byter du sista stavelsens う-ljud till dess motsvarande あ-ljud, och lägger till ない.',
  },
}

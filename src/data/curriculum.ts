import { themes, soundLessons, kanjiLessons, patterns } from './expansion'
import { t } from '../lib/language'
import { practiceLessons } from './practiceLessons'

export type LearningSkill = 'hiragana' | 'katakana' | 'reading' | 'vocabulary' | 'grammar' | 'verbs'

export type LearningCard = {
  id: string
  skill: LearningSkill
  front: string
  prompt: string
  answer: string
  accepted?: string[]
  explanation: string
  audio?: string
  frontLanguage?: 'ja' | 'sv' | 'en'
  tokens?: string[]
  choices?: string[]
  reading?: string
  example?: string
  optionGroup?: string
}

export type BodyPartTerm = {
  id: string
  kanji: string
  kana: string
  romaji: string
  meaning: string
  accepted?: string[]
  view: 'front' | 'back' | 'both'
  zone: string
}

export type SpatialTerm = {
  id: string
  kanji: string
  kana: string
  romaji: string
  meaning: string
  example: string
  exampleRomaji: string
  exampleMeaning: string
}

export type DrivingCommand = {
  id: string
  phrase: string
  kana: string
  romaji: string
  meaning: string
  action: 'straight' | 'left' | 'right' | 'stop'
}

export type Lesson = {
  id: string
  unit: string
  level: string
  title: string
  summary: string
  objective: string
  minutes: number
  cards: LearningCard[]
}

function kanaCards(lessonId: string, skill: 'hiragana' | 'katakana', rows: [string, string][]): LearningCard[] {
  const alternateRomaji: Record<string, string[]> = {
    shi: ['si'],
    chi: ['ti'],
    tsu: ['tu'],
    fu: ['hu'],
    ji: ['zi'],
    sha: ['sya'],
    shu: ['syu'],
    sho: ['syo'],
    cha: ['tya'],
    chu: ['tyu'],
    cho: ['tyo'],
    ja: ['zya', 'jya'],
    ju: ['zyu', 'jyu'],
    jo: ['zyo', 'jyo'],
  }
  return rows.map(([front, answer]) => ({
    id: `${lessonId}-${front}`,
    skill,
    front,
    prompt: t('Skriv ljudet med romaji.', 'Write the sound in romaji.'),
    answer: front === 'を' || front === 'ヲ' ? 'wo' : answer,
    ...(front === 'を' || front === 'ヲ'
      ? { accepted: ['o'] }
      : front === 'ぢ' || front === 'ヂ'
        ? { accepted: ['di', 'zi'] }
        : front === 'づ' || front === 'ヅ'
          ? { accepted: ['du'] }
          : alternateRomaji[answer]
            ? { accepted: alternateRomaji[answer] }
            : {}),
    explanation:
      front === 'を' || front === 'ヲ'
        ? t('Wo uttalas normalt o som partikel.', 'Wo is normally pronounced o as a particle.')
        : ['ぢ', 'ヂ', 'づ', 'ヅ'].includes(front)
          ? t(
              'Uttalet sammanfaller oftast med じ eller ず. Stavningen beror på ordet.',
              'Usually sounds like ji or zu. Spelling depends on the word.',
            )
          : front +
            ' → ' +
            answer +
            '. ' +
            (front.length > 1
              ? t(
                  'Det lilla tecknet hör ihop med det första. Säg båda på ett taktslag.',
                  'The small character joins the first one. Say both in a single beat.',
                )
              : t('Säg ljudet på ett kort taktslag.', 'Say the sound in one short beat.')),
  }))
}

function lesson(
  id: string,
  unit: string,
  level: string,
  title: string,
  summary: string,
  objective: string,
  lessonCards: LearningCard[],
): Lesson {
  return {
    id,
    unit,
    level,
    title,
    summary,
    objective,
    minutes: Math.max(3, Math.ceil(lessonCards.length * 0.65)),
    cards: lessonCards,
  }
}

const hiraVowels: [string, string][] = [
  ['あ', 'a'],
  ['い', 'i'],
  ['う', 'u'],
  ['え', 'e'],
  ['お', 'o'],
]
const hiraK: [string, string][] = [
  ['か', 'ka'],
  ['き', 'ki'],
  ['く', 'ku'],
  ['け', 'ke'],
  ['こ', 'ko'],
]
const hiraS: [string, string][] = [
  ['さ', 'sa'],
  ['し', 'shi'],
  ['す', 'su'],
  ['せ', 'se'],
  ['そ', 'so'],
]
const hiraT: [string, string][] = [
  ['た', 'ta'],
  ['ち', 'chi'],
  ['つ', 'tsu'],
  ['て', 'te'],
  ['と', 'to'],
]
const hiraN: [string, string][] = [
  ['な', 'na'],
  ['に', 'ni'],
  ['ぬ', 'nu'],
  ['ね', 'ne'],
  ['の', 'no'],
]
const hiraH: [string, string][] = [
  ['は', 'ha'],
  ['ひ', 'hi'],
  ['ふ', 'fu'],
  ['へ', 'he'],
  ['ほ', 'ho'],
]
const hiraM: [string, string][] = [
  ['ま', 'ma'],
  ['み', 'mi'],
  ['む', 'mu'],
  ['め', 'me'],
  ['も', 'mo'],
]
const hiraY: [string, string][] = [
  ['や', 'ya'],
  ['ゆ', 'yu'],
  ['よ', 'yo'],
]
const hiraR: [string, string][] = [
  ['ら', 'ra'],
  ['り', 'ri'],
  ['る', 'ru'],
  ['れ', 're'],
  ['ろ', 'ro'],
]
const hiraW: [string, string][] = [
  ['わ', 'wa'],
  ['を', 'o'],
  ['ん', 'n'],
]
const hiraDakuten: [string, string][] = [
  ['が', 'ga'],
  ['ぎ', 'gi'],
  ['ぐ', 'gu'],
  ['げ', 'ge'],
  ['ご', 'go'],
  ['ざ', 'za'],
  ['じ', 'ji'],
  ['ず', 'zu'],
  ['ぜ', 'ze'],
  ['ぞ', 'zo'],
  ['だ', 'da'],
  ['ぢ', 'ji'],
  ['づ', 'zu'],
  ['で', 'de'],
  ['ど', 'do'],
  ['ば', 'ba'],
  ['び', 'bi'],
  ['ぶ', 'bu'],
  ['べ', 'be'],
  ['ぼ', 'bo'],
]
const hiraP: [string, string][] = [
  ['ぱ', 'pa'],
  ['ぴ', 'pi'],
  ['ぷ', 'pu'],
  ['ぺ', 'pe'],
  ['ぽ', 'po'],
]
const hiraCombos: [string, string][] = [
  ['きゃ', 'kya'],
  ['きゅ', 'kyu'],
  ['きょ', 'kyo'],
  ['しゃ', 'sha'],
  ['しゅ', 'shu'],
  ['しょ', 'sho'],
  ['ちゃ', 'cha'],
  ['ちゅ', 'chu'],
  ['ちょ', 'cho'],
  ['にゃ', 'nya'],
  ['にゅ', 'nyu'],
  ['にょ', 'nyo'],
  ['ひゃ', 'hya'],
  ['ひゅ', 'hyu'],
  ['ひょ', 'hyo'],
  ['みゃ', 'mya'],
  ['みゅ', 'myu'],
  ['みょ', 'myo'],
  ['りゃ', 'rya'],
  ['りゅ', 'ryu'],
  ['りょ', 'ryo'],
  ['ぎゃ', 'gya'],
  ['ぎゅ', 'gyu'],
  ['ぎょ', 'gyo'],
  ['じゃ', 'ja'],
  ['じゅ', 'ju'],
  ['じょ', 'jo'],
  ['びゃ', 'bya'],
  ['びゅ', 'byu'],
  ['びょ', 'byo'],
  ['ぴゃ', 'pya'],
  ['ぴゅ', 'pyu'],
  ['ぴょ', 'pyo'],
]

const kataVowels: [string, string][] = [
  ['ア', 'a'],
  ['イ', 'i'],
  ['ウ', 'u'],
  ['エ', 'e'],
  ['オ', 'o'],
]
const kataK: [string, string][] = [
  ['カ', 'ka'],
  ['キ', 'ki'],
  ['ク', 'ku'],
  ['ケ', 'ke'],
  ['コ', 'ko'],
]
const kataS: [string, string][] = [
  ['サ', 'sa'],
  ['シ', 'shi'],
  ['ス', 'su'],
  ['セ', 'se'],
  ['ソ', 'so'],
]
const kataT: [string, string][] = [
  ['タ', 'ta'],
  ['チ', 'chi'],
  ['ツ', 'tsu'],
  ['テ', 'te'],
  ['ト', 'to'],
]
const kataN: [string, string][] = [
  ['ナ', 'na'],
  ['ニ', 'ni'],
  ['ヌ', 'nu'],
  ['ネ', 'ne'],
  ['ノ', 'no'],
]
const kataH: [string, string][] = [
  ['ハ', 'ha'],
  ['ヒ', 'hi'],
  ['フ', 'fu'],
  ['ヘ', 'he'],
  ['ホ', 'ho'],
]
const kataM: [string, string][] = [
  ['マ', 'ma'],
  ['ミ', 'mi'],
  ['ム', 'mu'],
  ['メ', 'me'],
  ['モ', 'mo'],
]
const kataYR: [string, string][] = [
  ['ヤ', 'ya'],
  ['ユ', 'yu'],
  ['ヨ', 'yo'],
  ['ラ', 'ra'],
  ['リ', 'ri'],
  ['ル', 'ru'],
  ['レ', 're'],
  ['ロ', 'ro'],
]
const kataW: [string, string][] = [
  ['ワ', 'wa'],
  ['ヲ', 'o'],
  ['ン', 'n'],
]
const kataDaku: [string, string][] = [
  ['ガ', 'ga'],
  ['ギ', 'gi'],
  ['グ', 'gu'],
  ['ゲ', 'ge'],
  ['ゴ', 'go'],
  ['ザ', 'za'],
  ['ジ', 'ji'],
  ['ズ', 'zu'],
  ['ゼ', 'ze'],
  ['ゾ', 'zo'],
  ['ダ', 'da'],
  ['ヂ', 'ji'],
  ['ヅ', 'zu'],
  ['デ', 'de'],
  ['ド', 'do'],
  ['バ', 'ba'],
  ['ビ', 'bi'],
  ['ブ', 'bu'],
  ['ベ', 'be'],
  ['ボ', 'bo'],
  ['パ', 'pa'],
  ['ピ', 'pi'],
  ['プ', 'pu'],
  ['ペ', 'pe'],
  ['ポ', 'po'],
]
const kataCombos: [string, string][] = hiraCombos.map(([hira, romaji]) => [
  Array.from(hira)
    .map((character) => String.fromCharCode(character.charCodeAt(0) + 96))
    .join(''),
  romaji,
])

export const bodyParts: BodyPartTerm[] = [
  {
    id: 'head',
    kanji: '頭',
    kana: 'あたま',
    romaji: 'atama',
    meaning: t('huvud', 'head'),
    accepted: ['huvudet'],
    view: 'both',
    zone: 'head',
  },
  {
    id: 'face',
    kanji: '顔',
    kana: 'かお',
    romaji: 'kao',
    meaning: t('ansikte', 'face'),
    accepted: ['ansiktet'],
    view: 'front',
    zone: 'face',
  },
  {
    id: 'eyes',
    kanji: '目',
    kana: 'め',
    romaji: 'me',
    meaning: t('öga', 'eye'),
    accepted: ['ögon', 'ögat', 'eyes'],
    view: 'front',
    zone: 'eyes',
  },
  {
    id: 'ears',
    kanji: '耳',
    kana: 'みみ',
    romaji: 'mimi',
    meaning: t('öra', 'ear'),
    accepted: ['öron', 'örat', 'ears'],
    view: 'both',
    zone: 'ears',
  },
  {
    id: 'nose',
    kanji: '鼻',
    kana: 'はな',
    romaji: 'hana',
    meaning: t('näsa', 'nose'),
    accepted: ['näsan'],
    view: 'front',
    zone: 'nose',
  },
  {
    id: 'mouth',
    kanji: '口',
    kana: 'くち',
    romaji: 'kuchi',
    meaning: t('mun', 'mouth'),
    accepted: ['munnen'],
    view: 'front',
    zone: 'mouth',
  },
  {
    id: 'neck',
    kanji: '首',
    kana: 'くび',
    romaji: 'kubi',
    meaning: t('hals', 'neck'),
    accepted: ['nacke', 'nacken'],
    view: 'both',
    zone: 'neck',
  },
  {
    id: 'shoulder',
    kanji: '肩',
    kana: 'かた',
    romaji: 'kata',
    meaning: t('axel', 'shoulder'),
    accepted: ['axeln', 'skuldra'],
    view: 'both',
    zone: 'shoulders',
  },
  {
    id: 'arm',
    kanji: '腕',
    kana: 'うで',
    romaji: 'ude',
    meaning: t('arm', 'arm'),
    accepted: ['armen'],
    view: 'both',
    zone: 'arms',
  },
  {
    id: 'hand',
    kanji: '手',
    kana: 'て',
    romaji: 'te',
    meaning: t('hand', 'hand'),
    accepted: ['handen'],
    view: 'both',
    zone: 'hands',
  },
  {
    id: 'stomach',
    kanji: 'お腹',
    kana: 'おなか',
    romaji: 'onaka',
    meaning: t('mage', 'stomach'),
    accepted: ['magen', 'belly'],
    view: 'front',
    zone: 'stomach',
  },
  {
    id: 'back',
    kanji: '背中',
    kana: 'せなか',
    romaji: 'senaka',
    meaning: t('rygg', 'back'),
    accepted: ['ryggen'],
    view: 'back',
    zone: 'back',
  },
  {
    id: 'leg',
    kanji: '脚',
    kana: 'あし',
    romaji: 'ashi',
    meaning: t('ben', 'leg'),
    accepted: ['benet', 'benen'],
    view: 'both',
    zone: 'legs',
  },
  {
    id: 'foot',
    kanji: '足',
    kana: 'あし',
    romaji: 'ashi',
    meaning: t('fot', 'foot'),
    accepted: ['foten', 'fötter', 'feet'],
    view: 'both',
    zone: 'feet',
  },
]

export const spatialTerms: SpatialTerm[] = [
  {
    id: 'above',
    kanji: '上',
    kana: 'うえ',
    romaji: 'ue',
    meaning: t('ovanför / på', 'above / on'),
    example: '本は机の上にあります。',
    exampleRomaji: 'Hon wa tsukue no ue ni arimasu.',
    exampleMeaning: t('Boken ligger på skrivbordet.', 'The book is on the desk.'),
  },
  {
    id: 'below',
    kanji: '下',
    kana: 'した',
    romaji: 'shita',
    meaning: t('under / nedanför', 'under / below'),
    example: '猫はテーブルの下にいます。',
    exampleRomaji: 'Neko wa teeburu no shita ni imasu.',
    exampleMeaning: t('Katten är under bordet.', 'The cat is under the table.'),
  },
  {
    id: 'right',
    kanji: '右',
    kana: 'みぎ',
    romaji: 'migi',
    meaning: t('till höger', 'right'),
    example: '駅は銀行の右にあります。',
    exampleRomaji: 'Eki wa ginkō no migi ni arimasu.',
    exampleMeaning: t('Stationen ligger till höger om banken.', 'The station is to the right of the bank.'),
  },
  {
    id: 'left',
    kanji: '左',
    kana: 'ひだり',
    romaji: 'hidari',
    meaning: t('till vänster', 'left'),
    example: '店は駅の左にあります。',
    exampleRomaji: 'Mise wa eki no hidari ni arimasu.',
    exampleMeaning: t('Butiken ligger till vänster om stationen.', 'The shop is to the left of the station.'),
  },
  {
    id: 'in-front',
    kanji: '前',
    kana: 'まえ',
    romaji: 'mae',
    meaning: t('framför', 'in front of'),
    example: '本屋は学校の前にあります。',
    exampleRomaji: 'Honya wa gakkō no mae ni arimasu.',
    exampleMeaning: t('Bokhandeln ligger framför skolan.', 'The bookshop is in front of the school.'),
  },
  {
    id: 'behind',
    kanji: '後ろ',
    kana: 'うしろ',
    romaji: 'ushiro',
    meaning: t('bakom', 'behind'),
    example: '公園は駅の後ろにあります。',
    exampleRomaji: 'Kōen wa eki no ushiro ni arimasu.',
    exampleMeaning: t('Parken ligger bakom stationen.', 'The park is behind the station.'),
  },
  {
    id: 'inside',
    kanji: '中',
    kana: 'なか',
    romaji: 'naka',
    meaning: t('inuti', 'inside'),
    example: '犬は車の中にいます。',
    exampleRomaji: 'Inu wa kuruma no naka ni imasu.',
    exampleMeaning: t('Hunden är inne i bilen.', 'The dog is in the car.'),
  },
  {
    id: 'outside',
    kanji: '外',
    kana: 'そと',
    romaji: 'soto',
    meaning: t('utanför', 'outside'),
    example: '子どもは家の外にいます。',
    exampleRomaji: 'Kodomo wa ie no soto ni imasu.',
    exampleMeaning: t('Barnet är utanför huset.', 'The child is outside the house.'),
  },
  {
    id: 'next-to',
    kanji: '隣',
    kana: 'となり',
    romaji: 'tonari',
    meaning: t('bredvid', 'next to'),
    example: 'カフェは駅の隣にあります。',
    exampleRomaji: 'Kafe wa eki no tonari ni arimasu.',
    exampleMeaning: t('Kaféet ligger bredvid stationen.', 'The cafe is next to the station.'),
  },
  {
    id: 'near',
    kanji: '近く',
    kana: 'ちかく',
    romaji: 'chikaku',
    meaning: t('nära', 'near'),
    example: '公園は駅の近くにあります。',
    exampleRomaji: 'Kōen wa eki no chikaku ni arimasu.',
    exampleMeaning: t('Parken ligger nära stationen.', 'The park is near the station.'),
  },
  {
    id: 'far',
    kanji: '遠く',
    kana: 'とおく',
    romaji: 'tōku',
    meaning: t('långt bort', 'far away'),
    example: '病院は学校から遠いです。',
    exampleRomaji: 'Byōin wa gakkō kara tōi desu.',
    exampleMeaning: t('Sjukhuset ligger långt från skolan.', 'The hospital is far from the school.'),
  },
  {
    id: 'between',
    kanji: '間',
    kana: 'あいだ',
    romaji: 'aida',
    meaning: t('mellan', 'between'),
    example: '駅は銀行と公園の間にあります。',
    exampleRomaji: 'Eki wa ginkō to kōen no aida ni arimasu.',
    exampleMeaning: t('Stationen ligger mellan banken och parken.', 'The station is between the bank and the park.'),
  },
]

export const drivingCommands: DrivingCommand[] = [
  {
    id: 'drive-straight',
    phrase: 'まっすぐ進んでください。',
    kana: 'まっすぐ すすんでください',
    romaji: 'Massugu susunde kudasai.',
    meaning: t('Fortsätt rakt fram, tack.', 'Please go straight.'),
    action: 'straight',
  },
  {
    id: 'drive-right',
    phrase: '右に曲がってください。',
    kana: 'みぎに まがってください',
    romaji: 'Migi ni magatte kudasai.',
    meaning: t('Sväng höger, tack.', 'Turn right, please.'),
    action: 'right',
  },
  {
    id: 'drive-straight-crossing',
    phrase: '交差点をまっすぐ進んでください。',
    kana: 'こうさてんを まっすぐ すすんでください',
    romaji: 'Kōsaten o massugu susunde kudasai.',
    meaning: t('Fortsätt rakt genom korsningen, tack.', 'Please go straight through the intersection.'),
    action: 'straight',
  },
  {
    id: 'drive-left',
    phrase: '左に曲がってください。',
    kana: 'ひだりに まがってください',
    romaji: 'Hidari ni magatte kudasai.',
    meaning: t('Sväng vänster, tack.', 'Please turn left.'),
    action: 'left',
  },
  {
    id: 'drive-right-again',
    phrase: '次の角を右に曲がってください。',
    kana: 'つぎのかどを みぎに まがってください',
    romaji: 'Tsugi no kado o migi ni magatte kudasai.',
    meaning: t('Sväng höger vid nästa hörn, tack.', 'Please turn right at the next corner.'),
    action: 'right',
  },
  {
    id: 'drive-stop',
    phrase: 'ここで止まってください。',
    kana: 'ここで とまってください',
    romaji: 'Koko de tomatte kudasai.',
    meaning: t('Stanna här, tack.', 'Please stop here.'),
    action: 'stop',
  },
]

const basic = t('Grund', 'Basics')
const n5 = t('Ungefär N5', 'Approx. N5')
const hira = 'ひらがな · Hiragana'
const kata = 'カタカナ · Katakana'
const vocab = 'ことば · ' + t('Ord i vardagen', 'Everyday words')
const grammar = '文法 · ' + t('Grammatik', 'Grammar')

function soundLesson(id: string, title: string, tip: string, rows: [string, string][]) {
  const script = id.startsWith('hira') ? 'hiragana' : 'katakana'
  return lesson(
    id,
    script === 'hiragana' ? hira : kata,
    basic,
    title,
    tip,
    t('Läs tecknen högt utan att titta på romaji.', 'Read the characters aloud without looking at romaji.'),
    kanaCards(id, script, rows),
  )
}

function read(id: string, title: string, tip: string, entries: [string, string, string, string[]?][]) {
  return lesson(
    id,
    id.startsWith('hira') ? hira : kata,
    basic,
    title,
    tip,
    t('Läs hela ordet med jämn rytm.', 'Read the whole word with an even rhythm.'),
    entries.map(([front, answer, explanation, accepted], i) => ({
      id: id + '-' + (i + 1),
      skill: 'reading',
      front,
      answer,
      accepted,
      explanation,
      prompt: t('Skriv uttalet med romaji.', 'Write the pronunciation in romaji.'),
      optionGroup: 'romaji',
    })),
  )
}

// Slash-separated glosses are independently accepted. Pipes separate extra synonyms.
type Word = [japanese: string, swedish: string, english: string, example: string, svExample: string, enExample: string]
function words(id: string, title: string, rows: Word[]) {
  return lesson(
    id,
    vocab,
    n5,
    title,
    t('Läs ordet högt och prova sedan exempelmeningen.', 'Read the word aloud, then try the example sentence.'),
    t('Koppla ihop betydelse, stavning och uttal.', 'Connect meaning, spelling and sound.'),
    rows.map(([front, sv, en, example, svExample, enExample], i) => {
      const [answer, ...accepted] = t(sv, en).split('|')
      return {
        id: id + '-' + (i + 1),
        skill: 'vocabulary',
        front,
        answer,
        accepted,
        example,
        prompt: t('Vad betyder ordet eller frasen?', 'What does this word or phrase mean?'),
        explanation: example + '  ·  ' + t(svExample, enExample),
      }
    }),
  )
}

function translate(
  id: string,
  title: string,
  tip: string,
  rows: [string, string, string, string][],
  skill: LearningSkill = 'grammar',
) {
  return lesson(
    id,
    grammar,
    n5,
    title,
    tip,
    t('Översätt hela uttrycket.', 'Translate the whole expression.'),
    rows.map(([front, sv, en, explanation], i) => {
      const [answer, ...accepted] = t(sv, en).split('|')
      return {
        id: id + '-' + (i + 1),
        skill,
        front,
        answer,
        accepted,
        explanation,
        prompt: t(
          'Översätt till svenska. Använd jag om den som talar.',
          'Translate into English. Use I for the speaker.',
        ),
        optionGroup: 'translation',
      }
    }),
  )
}

export const lessons: Lesson[] = [
  soundLesson(
    'hira-vowels',
    t('Vokalerna', 'The five vowels'),
    t(
      'Möt de fem grundljuden och lär dig skilja tecknen åt.',
      'Meet the five sounds that form the foundation of Japanese.',
    ),
    hiraVowels,
  ),
  soundLesson(
    'hira-k',
    t('K-raden', 'The K row'),
    t('Kombinera k-ljudet med de fem vokalerna.', 'Add k to each of the five vowels.'),
    hiraK,
  ),
  soundLesson(
    'hira-s',
    t('S-raden', 'The S row'),
    t('Lär dig s-raden och det viktiga し (shi).', 'Listen for shi instead of si.'),
    hiraS,
  ),
  read(
    'hira-first-words',
    t('Läs dina första ord', 'Your first words'),
    t(
      'Sätt redan kända tecken ihop till ord. Läs med ljuden, inte genom att ljuda varje bokstav på svenska.',
      'Put the sounds together in an even rhythm.',
    ),
    [
      ['すし', 'sushi', t('す + し läses su-shi, säg mororna jämnt.', 'Sushi. Two beats, su-shi.')],
      ['かさ', 'kasa', t('Paraply. か + さ läses ka-sa.', 'Umbrella. Two beats, ka-sa.')],
      ['あさ', 'asa', t('あさ betyder morgon; två öppna moror a-sa.', 'Morning. Two beats, a-sa.')],
      ['ここ', 'koko', t('ここ betyder här; samma tecken upprepas.', 'Here. Repeat ko twice.')],
    ],
  ),
  soundLesson(
    'hira-t',
    t('T-raden', 'The T row'),
    t('Möt ち (chi) och つ (tsu), två tecken som ofta blandas ihop.', 'Pay special attention to chi and tsu.'),
    hiraT,
  ),
  soundLesson(
    'hira-n',
    t('N-raden', 'The N row'),
    t('Läs na-, ni-, nu-, ne- och no-ljuden.', 'Notice the loops in nu and ne.'),
    hiraN,
  ),
  soundLesson(
    'hira-hm',
    t('H- och M-raderna', 'The H and M rows'),
    t('Lär dig två tydliga rader och uttalet ふ (fu).', 'For fu, blow gently between both lips.'),
    [...hiraH, ...hiraM],
  ),
  soundLesson(
    'hira-yrwn',
    t('Y, R, W och ん', 'Y, R, W and ん'),
    t('Avsluta grundtabellen; を uttalas oftast o som partikel.', 'Give ん a full beat of its own.'),
    [...hiraY, ...hiraR, ...hiraW],
  ),
  soundLesson(
    'hira-daku',
    t('Dakuten: tonande ljud', 'Voiced sounds'),
    t(
      'Två små markeringar gör många k-, s-, t- och h-ljud tonande.',
      'Two small marks change the sound, as in か → が.',
    ),
    hiraDakuten,
  ),
  soundLesson(
    'hira-p',
    t('Handakuten: p-ljud', 'The P sounds'),
    t('En liten ring på h-raden ger p-ljud.', 'A small circle on an H character gives a P sound.'),
    hiraP,
  ),
  soundLesson(
    'hira-combos',
    t('Kombinerade ljud', 'Contracted sounds'),
    t(
      'Litet ゃ, ゅ eller ょ bildar en enda mora med tecknet före.',
      'Small ゃ, ゅ and ょ join the previous character in a single beat.',
    ),
    hiraCombos,
  ),
  read(
    'hira-reading',
    t('Långa ljud och liten っ', 'Long vowels and small っ'),
    t(
      'Liten っ markerar en kort paus/dubbel konsonant. Långa vokaler tar tid.',
      'A small っ holds a beat before the next consonant.',
    ),
    [
      [
        'きって',
        'kitte',
        t('Lilla っ markerar en kort paus före t: ki-tte.', 'Postage stamp. Pause a beat before te.'),
      ],
      [
        'がっこう',
        'gakkou',
        t(
          'Lilla っ fördubblar k-ljudet; う förlänger vokalen i många ord.',
          'School. Hold k and lengthen the final o.',
        ),
      ],
      ['おかあさん', 'okaasan', t('あ förlänger a-ljudet: o-kaa-san.', 'Mother. Give aa two beats.')],
      [
        'しんぶん',
        'shinbun',
        t('ん är en egen mora; dess uttal anpassas något efter nästa ljud.', 'Newspaper. Each ん takes a beat.'),
      ],
      [
        'きょう',
        'kyou',
        t('きょ är en kombination; う förlänger ofta o-ljudet.', 'Today. きょ is one beat, then う lengthens it.'),
      ],
    ],
  ),
  ...soundLessons.slice(0, 2),
  soundLesson(
    'kata-vowels',
    t('Katakana: vokaler och K-raden', 'Vowels and the K row'),
    t(
      'Katakana används bland annat för lånord, namn och betoning.',
      'Katakana often marks loanwords, names and emphasis.',
    ),
    [...kataVowels, ...kataK],
  ),
  soundLesson(
    'kata-stn',
    t('S-, T- och N-raderna', 'The S, T and N rows'),
    t('Samma grundljud som hiragana, nya former.', 'Compare シ and ツ. Look at the direction of their short strokes.'),
    [...kataS, ...kataT, ...kataN],
  ),
  soundLesson(
    'kata-hm',
    t('H-, M-, Y-, R- och W-raderna', 'H, M, Y, R and W'),
    t('Öva formerna för h, m, y, r och w; ン är tecknet för n.', 'Complete the basic chart with ン for n.'),
    [...kataH, ...kataM, ...kataYR, ...kataW],
  ),
  soundLesson(
    'kata-daku',
    t('Tonande katakana', 'Voiced sounds and P'),
    t('Dakuten och handakuten fungerar som i hiragana.', 'The same marks work in both scripts.'),
    kataDaku,
  ),
  soundLesson(
    'kata-combos',
    t('Kombinerade katakana', 'Contracted katakana'),
    t(
      'Litet ャ, ュ eller ョ kombineras med tecknet före till en mora.',
      'Small ャ, ュ and ョ combine with the preceding character.',
    ),
    kataCombos,
  ),
  read(
    'kata-special',
    t('Lånljud och liten ッ', 'Loan sounds and small ッ'),
    t(
      'Små vokaler hjälper till att skriva många främmande ljud; ッ markerar en kort paus.',
      'Small vowels extend the range of sounds.',
    ),
    [
      ['ファ', 'fa', t('フ + litet ァ återger ljudet fa.', 'フ and a small ァ make fa.')],
      ['ティ', 'ti', t('テ + litet ィ används för att återge ti-ljud i lånord.', 'テ with a small ィ spells ti.')],
      ['ヴァ', 'va', t('ヴ med litet ァ återger va; användningen varierar mellan ord.', 'ヴ and small ァ spell va.')],
      ['ベッド', 'beddo', t('Lilla ッ markerar en kort paus/dubbel konsonant.', 'Bed. Hold one beat before do.')],
      ['メール', 'meeru', t('ー markerar en lång vokal; uttalet är ungefär mēru.', 'Email. The bar lengthens e.')],
    ],
  ),
  read(
    'kata-loanwords',
    t('Låneord och långt streck', 'Loanwords and long vowels'),
    t('Katakana använder ー för att markera en lång vokal.', 'The bar ー lengthens the preceding vowel.'),
    [
      [
        'コーヒー',
        'kōhī',
        t(
          'ー förlänger vokalen som står före: kōhī. Du kan också skriva koohii eller kouhii.',
          'Coffee. Lengthen both vowels.',
        ),
        ['koohii', 'kouhii'],
      ],
      ['ホテル', 'hoteru', t('Låneordet “hotel” skrivs efter japanskt ljudmönster.', 'Hotel. Notice the final ru.')],
      [
        'テレビ',
        'terebi',
        t('Lånordet “TV”; japanska använder vokaler mellan konsonanter.', 'Television. Three beats, te-re-bi.'),
      ],
      ['スーパー', 'suupaa', t('Två långa vokaler markeras här med ー.', 'Supermarket. Both bars add a beat.')],
      [
        'タクシー',
        'takushii',
        t('シ = shi; ー förlänger det sista i-ljudet.', 'Taxi. Hold the final i for two beats.'),
      ],
    ],
  ),
  ...soundLessons.slice(2),
  words('n5-greetings', t('Vardagliga ord', 'Everyday words'), [
    ['水（みず）', 'vatten', 'water', '水をください。', 'Vatten, tack.', 'Water, please.'],
    ['本（ほん）', 'bok|en bok', 'book|a book', '本を読みます。', 'Jag läser en bok.', 'I read a book.'],
    [
      '人（ひと）',
      'person|människa',
      'person|human',
      'あの人はだれですか。',
      'Vem är den personen?',
      'Who is that person?',
    ],
    ['今日（きょう）', 'idag', 'today', '今日は暑いです。', 'Det är varmt idag.', 'It is hot today.'],
    ['学校（がっこう）', 'skola', 'school', '学校に行きます。', 'Jag går till skolan.', 'I go to school.'],
    ['学生（がくせい）', 'student|elev', 'student|pupil', '学生です。', 'Jag är student.', 'I am a student.'],
  ]),
  words('n5-greetings-2', t('Hälsningar och småord', 'Greetings and polite phrases'), [
    [
      'おはようございます',
      'god morgon',
      'good morning',
      '先生、おはようございます。',
      'God morgon, fröken! (Artigt.)',
      'Good morning, teacher! (Polite.)',
    ],
    [
      'こんにちは',
      'hej|god dag',
      'hello|hi|good afternoon',
      '田中さん、こんにちは。',
      'Hej, Tanaka! (Dagtid.)',
      'Hello, Tanaka! (Daytime.)',
    ],
    [
      'こんばんは',
      'god kväll',
      'good evening',
      '皆さん、こんばんは。',
      'God kväll allihop.',
      'Good evening, everyone.',
    ],
    ['ありがとう', 'tack', 'thank you|thanks', 'どうもありがとう。', 'Tack så mycket.', 'Thank you very much.'],
    [
      'すみません',
      'ursäkta|förlåt',
      'excuse me|sorry',
      'すみません、駅はどこですか。',
      'Ursäkta, var ligger stationen?',
      'Excuse me, where is the station?',
    ],
    [
      'お願いします（おねがいします）',
      'snälla / jag ber dig|tack',
      'please',
      'お茶をお願いします。',
      'Te, tack.',
      'Tea, please.',
    ],
  ]),
  words('n5-people', t('Människor och familj', 'People and family'), [
    [
      '友達（ともだち）',
      'vän|kompis',
      'friend',
      '友達と遊びます。',
      'Jag umgås med en vän.',
      'I hang out with a friend.',
    ],
    [
      '家族（かぞく）',
      'familj',
      'family',
      '家族は四人です。',
      'Vi är fyra i familjen.',
      'There are four people in my family.',
    ],
    [
      '母（はは）',
      'min mor|mamma|min mamma|mor',
      'my mother|mother|mom|mum',
      '母は先生です。',
      'Min mamma är lärare. Om min egen mamma.',
      'My mother is a teacher. Used about my own mother.',
    ],
    [
      '父（ちち）',
      'min far|pappa|min pappa|far',
      'my father|father|dad',
      '父は医者です。',
      'Min pappa är läkare. Om min egen pappa.',
      'My father is a doctor. Used about my own father.',
    ],
    ['子ども（こども）', 'barn', 'child|kid|children', '子どもがいます。', 'Jag har barn.', 'I have children.'],
    [
      '先生（せんせい）',
      'lärare',
      'teacher',
      '田中先生です。',
      'Det här är lärare Tanaka.',
      'This is Mr Tanaka, our teacher.',
    ],
  ]),
  words('n5-places', t('Platser omkring dig', 'Places around you'), [
    [
      '駅（えき）',
      'station|tågstation',
      'station|train station',
      '駅で会いましょう。',
      'Vi ses på stationen.',
      'Let’s meet at the station.',
    ],
    ['店（みせ）', 'butik|affär', 'shop|store', '小さい店です。', 'Det är en liten butik.', 'It is a small shop.'],
    ['家（いえ）', 'hus / hem', 'house / home', '家に帰ります。', 'Jag går hem.', 'I go home.'],
    [
      '図書館（としょかん）',
      'bibliotek',
      'library',
      '図書館で勉強します。',
      'Jag pluggar på biblioteket.',
      'I study at the library.',
    ],
    ['会社（かいしゃ）', 'företag|bolag', 'company|firm', '会社に行きます。', 'Jag går till jobbet.', 'I go to work.'],
    [
      '病院（びょういん）',
      'sjukhus',
      'hospital',
      '病院はどこですか。',
      'Var ligger sjukhuset?',
      'Where is the hospital?',
    ],
  ]),
  words('n5-food', t('Mat och dryck', 'Food and drink'), [
    [
      'ご飯（ごはん）',
      'ris / måltid|kokt ris',
      'rice / meal|cooked rice',
      'ご飯を食べます。',
      'Jag äter ris.',
      'I eat rice.',
    ],
    ['お茶（おちゃ）', 'te', 'tea|green tea', 'お茶を飲みます。', 'Jag dricker te.', 'I drink tea.'],
    ['魚（さかな）', 'fisk', 'fish', '魚が好きです。', 'Jag gillar fisk.', 'I like fish.'],
    ['肉（にく）', 'kött', 'meat', '肉は食べません。', 'Jag äter inte kött.', 'I do not eat meat.'],
    [
      '野菜（やさい）',
      'grönsaker|grönsak',
      'vegetables|vegetable',
      '野菜を切ります。',
      'Jag skär grönsaker.',
      'I cut vegetables.',
    ],
    [
      '朝ご飯（あさごはん）',
      'frukost',
      'breakfast',
      '朝ご飯はパンです。',
      'Jag äter bröd till frukost.',
      'I have bread for breakfast.',
    ],
  ]),
  words('n5-actions', t('Vanliga handlingar', 'Common actions'), [
    ['行く（いく）', 'gå / åka', 'go', '東京に行きます。', 'Jag åker till Tokyo.', 'I go to Tokyo.'],
    ['来る（くる）', 'komma', 'come', '友達が来ます。', 'En vän kommer.', 'A friend is coming.'],
    [
      '見る（みる）',
      'se / titta på|titta',
      'see / watch|look at',
      '映画を見ます。',
      'Jag ser en film.',
      'I watch a movie.',
    ],
    ['読む（よむ）', 'läsa', 'read', '新聞を読みます。', 'Jag läser tidningen.', 'I read the newspaper.'],
    [
      '聞く（きく）',
      'lyssna / fråga|höra',
      'listen / ask|hear|listen to',
      '音楽を聞きます。',
      'Jag lyssnar på musik.',
      'I listen to music.',
    ],
    ['買う（かう）', 'köpa', 'buy', '本を買います。', 'Jag köper en bok.', 'I buy a book.'],
    ['食べる（たべる）', 'äta', 'eat', '何を食べますか。', 'Vad äter du?', 'What are you eating?'],
    ['飲む（のむ）', 'dricka', 'drink', '何を飲みますか。', 'Vad dricker du?', 'What are you drinking?'],
  ]),
  lesson(
    'n5-body-parts',
    'ことば · ' + t('Kroppen', 'Body'),
    n5,
    t('Utforska kroppen', 'Explore the body'),
    t('Peka på en kroppsdel för att se ordet.', 'Point to a body part to see its name.'),
    t('Lär dig namn på kroppsdelar.', 'Learn the names of body parts.'),
    bodyParts.map((part) => ({
      id: 'n5-body-parts-' + part.id,
      skill: 'vocabulary',
      optionGroup: 'body-parts',
      front: part.kanji + '（' + part.kana + '）',
      audio: part.kana,
      prompt: t('Vilken kroppsdel?', 'Which body part?'),
      answer: part.meaning,
      accepted: part.accepted,
      explanation: part.kana + ' · ' + part.romaji + ' · ' + part.meaning,
    })),
  ),
  lesson(
    'n5-directions',
    'ことば · ' + t('Lägesord', 'Location'),
    n5,
    t('Förklara var något finns', 'Describing locations'),
    t('Öva på att säga var något finns.', 'Practise describing where something is.'),
    t('Använd に med あります eller います.', 'Use に with あります or います.'),
    spatialTerms.map((term) => ({
      id: 'n5-directions-' + term.id,
      skill: 'vocabulary',
      optionGroup: 'directions',
      front: term.exampleMeaning,
      frontLanguage: t('sv', 'en') as 'sv' | 'en',
      prompt: t('Skriv meningen på japanska.', 'Write the sentence in Japanese.'),
      answer: term.example,
      accepted: [term.exampleRomaji],
      explanation: term.kanji + '（' + term.kana + '） · ' + term.meaning + ' · ' + term.exampleRomaji,
    })),
  ),
  lesson(
    'n5-driving-game',
    'ことば · ' + t('Bilresan', 'Driving'),
    n5,
    t('Följ instruktionerna', 'Follow directions'),
    t('Lyssna eller läs och välj vart du ska köra.', 'Listen or read and choose where to drive.'),
    t('Förstå enkla vägbeskrivningar.', 'Follow simple directions.'),
    drivingCommands.map((command) => ({
      id: 'n5-driving-game-' + command.id,
      skill: 'vocabulary',
      optionGroup: 'driving-directions',
      front: command.phrase,
      audio: command.kana,
      prompt: t('Vilken riktning?', 'Which direction?'),
      answer: {
        left: t('vänster', 'left'),
        right: t('höger', 'right'),
        straight: t('rakt fram', 'straight'),
        stop: t('stanna', 'stop'),
      }[command.action],
      accepted: [command.action, command.meaning],
      explanation: command.kana + ' · ' + command.romaji + ' · ' + command.meaning,
    })),
  ),
  words('n5-adjectives-words', t('Beskrivande ord', 'Describing things'), [
    ['大きい（おおきい）', 'stor', 'big|large', '大きい犬です。', 'Det är en stor hund.', 'It is a big dog.'],
    ['小さい（ちいさい）', 'liten', 'small|little', '小さい猫です。', 'Det är en liten katt.', 'It is a small cat.'],
    ['新しい（あたらしい）', 'ny', 'new', '新しい本です。', 'Det är en ny bok.', 'It is a new book.'],
    [
      '古い（ふるい）',
      'gammal|äldre',
      'old',
      '古い家です。',
      'Det är ett gammalt hus. Används om saker.',
      'It is an old house. Used of things.',
    ],
    [
      '好き（すき）',
      'tycka om|gilla|gillar',
      'like|fond of',
      '日本語が好きです。',
      'Jag gillar japanska.',
      'I like Japanese.',
    ],
    [
      'おいしい',
      'god / välsmakande|gott',
      'delicious / tasty',
      'おいしいですね。',
      'Visst är det gott?',
      'Delicious, isn’t it?',
    ],
  ]),
  words('n5-time', t('Tid och dagar', 'Time and days'), [
    [
      '今週（こんしゅう）',
      'den här veckan',
      'this week',
      '今週は忙しいです。',
      'Jag är upptagen den här veckan.',
      'I am busy this week.',
    ],
    ['明日（あした）', 'i morgon', 'tomorrow', 'また明日。', 'Vi ses i morgon.', 'See you tomorrow.'],
    ['昨日（きのう）', 'i går', 'yesterday', '昨日は休みでした。', 'Jag var ledig igår.', 'I was off yesterday.'],
    [
      '毎日（まいにち）',
      'varje dag|dagligen',
      'every day|daily',
      '毎日歩きます。',
      'Jag går varje dag.',
      'I walk every day.',
    ],
    [
      '七時（しちじ）',
      'klockan sju|sju|7',
      'seven o’clock|seven|7',
      '七時に起きます。',
      'Jag går upp klockan sju.',
      'I get up at seven.',
    ],
  ]),
  words('n5-travel', t('På resan', 'On the move'), [
    ['電車（でんしゃ）', 'tåg', 'train', '電車に乗ります。', 'Jag tar tåget.', 'I take the train.'],
    ['切符（きっぷ）', 'biljett', 'ticket', '切符を買います。', 'Jag köper en biljett.', 'I buy a ticket.'],
    ['出口（でぐち）', 'utgång', 'exit', '出口は右です。', 'Utgången är till höger.', 'The exit is on the right.'],
    [
      '入口（いりぐち）',
      'ingång',
      'entrance',
      '入口はあそこです。',
      'Ingången är där borta.',
      'The entrance is over there.',
    ],
    [
      '空港（くうこう）',
      'flygplats',
      'airport',
      '空港までお願いします。',
      'Till flygplatsen, tack.',
      'To the airport, please.',
    ],
    ['地図（ちず）', 'karta', 'map', '地図を見ましょう。', 'Vi tittar på kartan.', 'Let’s look at the map.'],
  ]),
  words('n5-shopping', t('I butiken', 'Shopping'), [
    ['いくら', 'hur mycket|vad kostar', 'how much', 'これはいくらですか。', 'Vad kostar den här?', 'How much is this?'],
    ['円（えん）', 'yen', 'yen', '百円です。', 'Det kostar hundra yen.', 'It is a hundred yen.'],
    ['安い（やすい）', 'billig', 'cheap|inexpensive', '安いですね。', 'Vad billigt!', 'That is cheap!'],
    [
      '高い（たかい）',
      'dyr / hög',
      'expensive / high|tall',
      'このかばんは高いです。',
      'Den här väskan är dyr.',
      'This bag is expensive.',
    ],
    ['現金（げんきん）', 'kontanter|kontant', 'cash', '現金で払います。', 'Jag betalar kontant.', 'I will pay cash.'],
    ['袋（ふくろ）', 'påse', 'bag', '袋をください。', 'En påse, tack.', 'A bag, please.'],
  ]),
  ...themes,
  ...kanjiLessons,
  translate(
    'n5-copula',
    t('Påståenden och frågor', 'Statements and questions'),
    t('Avsluta artigt med です. Lägg till か för en fråga.', 'End politely with です. Add か for a question.'),
    [
      [
        'わたしは学生です。',
        'Jag är student.|Jag är en student|Jag är elev',
        'I am a student.|I’m a student',
        t('は markerar ämnet och uttalas wa.', 'は marks the topic and sounds like wa.'),
      ],
      [
        '田中さんは先生です。',
        'Tanaka är lärare.',
        'Tanaka is a teacher.|Mr Tanaka is a teacher|Ms Tanaka is a teacher',
        t('さん är en artig titel efter namnet.', 'さん is a polite title after a name.'),
      ],
      [
        '学生ですか。',
        'Är du student?|Är du en student',
        'Are you a student?',
        t('か markerar frågan. Du är underförstått.', 'か marks the question. You is implied.'),
      ],
      [
        'いいえ、学生ではありません。',
        'Nej, jag är inte student.|Nej jag är ingen student',
        'No, I am not a student.|No I’m not a student',
        t('ではありません nekar ett substantiv artigt.', 'ではありません politely negates a noun.'),
      ],
    ],
  ),
  translate(
    'n5-particles-1',
    t('Partiklarna は, の och も', 'Particles は, の and も'),
    t('Partikeln följer ordet som den hör till.', 'Particles follow the words they mark.'),
    [
      [
        'わたしは先生です。',
        'Jag är lärare.',
        'I am a teacher.|I’m a teacher',
        t('は markerar ämnet.', 'は marks the topic.'),
      ],
      [
        '日本語の本',
        'en bok på japanska|en japansk bok|japanskabok',
        'a book in Japanese|a Japanese book|a Japanese language book',
        t('の kopplar språket till boken.', 'の connects the language to the book.'),
      ],
      [
        'わたしも学生です。',
        'Jag är också student.|Jag är också en student',
        'I am also a student.|I am a student too|I’m also a student',
        t('も betyder också.', 'も means also.'),
      ],
      [
        '田中さんの本',
        'Tanakas bok',
        'Tanaka’s book|Mr Tanaka’s book',
        t('の markerar ägaren.', 'の marks the owner.'),
      ],
    ],
  ),
  translate(
    'n5-demonstratives',
    t('Peka ut saker', 'Pointing things out'),
    t(
      'Tänk på avståndet till den som talar och den som lyssnar.',
      'Think about distance from the speaker and listener.',
    ),
    [
      [
        'これは本です。',
        'Det här är en bok.|Detta är en bok',
        'This is a book.',
        t('これ är nära talaren.', 'これ is near the speaker.'),
      ],
      [
        'それは何ですか。',
        'Vad är det där?|Vad är det',
        'What is that?|What’s that',
        t('それ är nära lyssnaren.', 'それ is near the listener.'),
      ],
      [
        'あれは学校です。',
        'Det där borta är en skola.|Den där borta är en skola|Det där är en skola',
        'That over there is a school.|That is a school',
        t('あれ är långt från båda.', 'あれ is far from both people.'),
      ],
      [
        'この本はおもしろいです。',
        'Den här boken är intressant.|Denna bok är intressant',
        'This book is interesting.',
        t('この följs av ett substantiv.', 'この must precede a noun.'),
      ],
    ],
  ),
  translate(
    'n5-particles-2',
    t('Partiklarna を, に och で', 'Particles を, に and で'),
    t(
      'Skilj mellan objekt, mål och plats för handlingen.',
      'Distinguish objects, destinations and locations of actions.',
    ),
    [
      [
        '水を飲みます。',
        'Jag dricker vatten.',
        'I drink water.|I will drink water',
        t('を markerar objektet.', 'を marks the object.'),
      ],
      [
        '学校に行きます。',
        'Jag går till skolan.|Jag åker till skolan',
        'I go to school.|I will go to school',
        t('に markerar målet.', 'に marks the destination.'),
      ],
      [
        '七時に起きます。',
        'Jag går upp klockan sju.|Jag vaknar klockan sju|Jag går upp sju',
        'I get up at seven.|I wake up at seven|I get up at 7',
        t('に markerar tidpunkten.', 'に marks a specific time.'),
      ],
      [
        '図書館で本を読みます。',
        'Jag läser en bok på biblioteket.|Jag läser böcker på biblioteket',
        'I read a book at the library.|I read books at the library',
        t('で anger var du läser.', 'で tells us where the reading takes place.'),
      ],
    ],
  ),
  translate(
    'n5-verbs',
    t('Artiga verb', 'Polite verbs'),
    t('ます kan uttrycka både nutid och framtid.', 'ます can refer to the present or future.'),
    [
      [
        '毎日、本を読みます。',
        'Jag läser en bok varje dag.|Jag läser böcker varje dag',
        'I read a book every day.|I read books every day',
        t('毎日 gör detta till en vana.', '毎日 makes this a habit.'),
      ],
      [
        'お茶を飲みます。',
        'Jag dricker te.',
        'I drink tea.|I will drink tea',
        t('飲みます uttalas nomimasu.', '飲みます is read nomimasu.'),
      ],
      [
        '明日、学校に行きます。',
        'Jag går till skolan i morgon.|Jag åker till skolan imorgon',
        'I will go to school tomorrow.|I’m going to school tomorrow',
        t('明日 visar framtid.', '明日 indicates the future.'),
      ],
      [
        '何を食べますか。',
        'Vad äter du?|Vad ska du äta',
        'What will you eat?|What are you eating|What do you eat',
        t('何 frågar efter vad.', '何 asks what.'),
      ],
    ],
    'verbs',
  ),
  translate(
    'n5-masu-forms',
    t('Nekande form och dåtid', 'Negatives and past tense'),
    t('Jämför ändelserna efter 飲み.', 'Compare the endings after 飲み.'),
    [
      [
        '飲みます',
        'dricker / kommer att dricka|jag dricker',
        'drink / will drink|I drink|I will drink',
        t('Artig form för nutid eller framtid.', 'Polite non-past.'),
      ],
      [
        '飲みません',
        'dricker inte / kommer inte att dricka|jag dricker inte',
        'do not drink / will not drink|I do not drink|I don’t drink',
        t('ません nekar verbet.', 'ません negates the verb.'),
      ],
      ['飲みました', 'drack|jag drack', 'drank|I drank', t('ました visar dåtid.', 'ました marks the past.')],
      [
        '飲みませんでした',
        'drack inte|jag drack inte',
        'did not drink|I did not drink|I didn’t drink',
        t('ませんでした nekar i dåtid.', 'ませんでした gives a negative past.'),
      ],
    ],
    'verbs',
  ),
  translate(
    'n5-adjectives',
    t('Beskriv saker', 'Adjectives'),
    t('Jämför い och な före substantiv.', 'Compare い and な before nouns.'),
    [
      [
        'おいしい水',
        'gott vatten',
        'delicious water|tasty water',
        t('い följs direkt av substantivet.', 'The noun follows い directly.'),
      ],
      [
        '静かな町',
        'en lugn stad|en tyst stad|lugn stad',
        'a quiet town|a quiet city',
        t('静か behöver な framför 町.', '静か needs な before 町.'),
      ],
      [
        'この映画はおもしろいです。',
        'Den här filmen är intressant.|Denna film är intressant',
        'This movie is interesting.',
        t('おもしろい är ett い-adjektiv.', 'おもしろい is an い adjective.'),
      ],
      [
        '高くないです。',
        'Det är inte dyrt.|Det är inte högt',
        'It is not expensive.|It isn’t expensive|It is not high',
        t('Byt sista い mot くない.', 'Replace the last い with くない.'),
      ],
    ],
  ),
  translate(
    'n5-existence',
    t('Var saker finns', 'Where things are'),
    t(
      'います används för människor och djur, あります för saker.',
      'Use います for people and animals, あります for objects.',
    ),
    [
      ['猫がいます。', 'Det finns en katt.', 'There is a cat.', t('En katt är ett djur.', 'A cat is an animal.')],
      ['本があります。', 'Det finns en bok.', 'There is a book.', t('En bok är en sak.', 'A book is an object.')],
      [
        '机の上に本があります。',
        'Det finns en bok på bordet.|Det ligger en bok på skrivbordet|Det finns en bok på skrivbordet',
        'There is a book on the desk.|There is a book on the table',
        t('上 betyder ovanpå.', '上 means on top.'),
      ],
      [
        '学校に先生がいます。',
        'Det finns en lärare på skolan.|Det finns en lärare i skolan',
        'There is a teacher at school.|There is a teacher at the school',
        t('に anger platsen.', 'に marks the location.'),
      ],
    ],
  ),
  translate(
    'n5-sentence-order',
    t('Japansk ordföljd', 'Word order'),
    t('Verbet står oftast sist.', 'The verb usually comes last.'),
    [
      [
        'わたしは水を飲みます。',
        'Jag dricker vatten.',
        'I drink water.',
        t('を markerar vatten som objekt.', 'を marks water as the object.'),
      ],
      [
        '田中さんは学校に行きます。',
        'Tanaka går till skolan.|Tanaka åker till skolan',
        'Tanaka goes to school.|Mr Tanaka goes to school',
        t('に markerar målet.', 'に marks the destination.'),
      ],
      [
        '本を読みます。',
        'Jag läser en bok.|Jag läser böcker',
        'I read a book.|I read books',
        t('Vem som läser framgår av sammanhanget.', 'Context tells us who is reading.'),
      ],
      [
        '日本語を勉強します。',
        'Jag studerar japanska.|Jag pluggar japanska',
        'I study Japanese.',
        t('勉強します betyder studerar.', '勉強します means study.'),
      ],
    ],
    'reading',
  ),
  ...practiceLessons,
  ...patterns,
]

export const allLearningCards = lessons.flatMap((entry) => entry.cards)
export const lessonById = (id: string) => lessons.find((entry) => entry.id === id)
export const unitNames = [...new Set(lessons.map((entry) => entry.unit))]
export const skillLabels: Record<LearningSkill, string> = {
  hiragana: 'Hiragana',
  katakana: 'Katakana',
  reading: t('Läsning', 'Reading'),
  vocabulary: t('Ordförråd', 'Vocabulary'),
  grammar: t('Grammatik', 'Grammar'),
  verbs: t('Verb', 'Verbs'),
}

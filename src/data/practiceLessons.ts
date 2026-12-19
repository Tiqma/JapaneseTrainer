import type { Lesson, LearningCard } from './curriculum'
import { lang, t } from '../lib/language'
import verbs from './verbs.json'

type Card = Omit<LearningCard, 'id' | 'skill'>
function drill(
  id: string,
  title: string,
  summary: string,
  cards: Card[],
  skill: LearningCard['skill'] = 'grammar',
): Lesson {
  return {
    id,
    unit: '文法 · ' + t('Aktiv träning', 'Active practice'),
    title,
    level: t('Ungefär N5', 'Approx. N5'),
    summary,
    objective: summary,
    minutes: Math.ceil(cards.length * 0.8),
    cards: cards.map((card, i) => ({ ...card, skill, id: id + '-' + (i + 1) })),
  }
}

const formPrompt = (form: string) => t('Skriv ' + form + '-formen.', 'Write the ' + form + ' form.')
const intro: Card[] = [
  {
    front: '水を＿ください。（飲む）',
    answer: 'のんで',
    accepted: ['飲んで', 'nonde'],
    prompt: formPrompt('te'),
    explanation: 'む → んで',
    optionGroup: 'forms',
  },
  {
    front: '今日は学校に＿。（行く）',
    answer: 'いかない',
    accepted: ['行かない', 'ikanai'],
    prompt: formPrompt('nai'),
    explanation: 'く → かない',
    optionGroup: 'forms',
  },
  {
    front: '昨日、手紙を＿。（書く）',
    answer: 'かいた',
    accepted: ['書いた', 'kaita'],
    prompt: formPrompt('ta'),
    explanation: 'く → いた',
    optionGroup: 'forms',
  },
  ...[
    ['食べる → 食べない', t('äter inte', 'do not eat'), 'る → ない'],
    ['飲む → 飲まない', t('dricker inte', 'do not drink'), 'む → まない'],
    ['行く → 行った', t('gick / åkte', 'went'), t('Undantag', 'Exception') + ' · 行った'],
    ['食べました', t('åt', 'ate'), t('Artig dåtid', 'Polite past')],
  ].map(([front, answer, explanation]) => ({
    front,
    answer,
    explanation,
    accepted: [t('jag ', 'I ') + answer.split(' / ')[0]],
    prompt: t('Översätt den sista formen.', 'Translate the final form.'),
    optionGroup: 'verb-meaning',
  })),
]

const conjugations = (['te', 'ta', 'nai'] as const).map((form) =>
  drill(
    'forms-' + form,
    t('Böj verb', 'Conjugate verbs') + ' · ' + form,
    {
      te: t(
        'Använd て för att koppla ihop handlingar eller be om något med てください.',
        'Use て to link actions or make requests with てください.',
      ),
      ta: t(
        'Byt て eller で mot た eller だ för vardaglig dåtid.',
        'Change て or で to た or だ for plain past tense.',
      ),
      nai: t(
        'Ta bort る för ichidan. För godan, byt till a-raden före ない. う blir わ.',
        'Drop る for ichidan. For godan, move to the a row before ない. う becomes わ.',
      ),
    }[form],
    verbs.map((verb) => {
      const kana = verb[form]
      // The kanji in this word list covers the first mora, except 作 (つく).
      const offset = verb.kanji === '作る' ? 2 : 1
      const written = verb.kanji === 'する' ? kana : verb.kanji[0] + kana.slice(offset)
      const group =
        verb.group === 'irregular' || (verb.kanji === '行く' && form !== 'nai')
          ? t('Undantag', 'Exception')
          : verb.group.split('-')[0]
      return {
        front: verb.kanji,
        audio: verb.reading,
        prompt: formPrompt(form),
        answer: kana,
        accepted: [verb[(form + 'Romaji') as 'teRomaji' | 'taRomaji' | 'naiRomaji'], written],
        optionGroup: 'forms',
        explanation: group + ' · ' + verb.kanji + '（' + verb.reading + '） → ' + written + '（' + kana + '）',
      }
    }),
    'verbs',
  ),
)

const sentences = [
  ['水 を 飲みます', 'みずをのみます', 'mizu o nomimasu', 'Jag dricker vatten.', 'I drink water.'],
  [
    '駅 で 会いましょう',
    'えきであいましょう',
    'eki de aimashou',
    'Vi träffas på stationen.',
    'Let’s meet at the station.',
  ],
  ['これ は 本 です', 'これはほんです', 'kore wa hon desu', 'Det här är en bok.', 'This is a book.'],
  ['お茶 を ください', 'おちゃをください', 'ocha o kudasai', 'Te, tack.', 'Tea, please.'],
  ['日本語 が 好き です', 'にほんごがすきです', 'nihongo ga suki desu', 'Jag gillar japanska.', 'I like Japanese.'],
  [
    'トイレ は どこ です か',
    'といれはどこですか',
    'toire wa doko desu ka',
    'Var är toaletten?',
    'Where is the restroom?',
  ],
  [
    'この 本 は いくら です か',
    'このほんはいくらですか',
    'kono hon wa ikura desu ka',
    'Vad kostar den här boken?',
    'How much is this book?',
  ],
  [
    '写真 を 撮って も いい です か',
    'しゃしんをとってもいいですか',
    'shashin o totte mo ii desu ka',
    'Får jag ta ett foto?',
    'May I take a photo?',
  ],
  ['ここ で 待って ください', 'ここでまってください', 'koko de matte kudasai', 'Vänta här, tack.', 'Please wait here.'],
  ['猫 が います', 'ねこがいます', 'neko ga imasu', 'Det finns en katt.', 'There is a cat.'],
]

const blanks = [
  ['私＿学生です。', 'は', 'wa', 'Ämne', 'Topic'],
  ['田中さん＿本です。', 'の', 'no', 'Ägande', 'Possession'],
  ['水＿飲みます。', 'を', 'o', 'Direkt objekt', 'Direct object'],
  ['図書館＿勉強します。', 'で', 'de', 'Plats för handlingen', 'Location of the action'],
  ['七時＿起きます。', 'に', 'ni', 'Tidpunkt', 'Point in time'],
  ['私＿学生です。', 'も', 'mo', 'Jag är också student.', 'I am also a student.'],
  ['猫＿います。', 'が', 'ga', 'Introducera en katt.', 'Introduce a cat.'],
  ['学生です＿。', 'か', 'ka', 'Ställ en fråga.', 'Ask a question.'],
]

const dialogues = [
  [
    'A　何を飲みますか。\nB　お茶をお願いします。',
    'Vad beställer B?',
    'What does B order?',
    'te',
    'tea',
    'お茶',
    'おちゃ',
    'A frågar vad B vill dricka.',
    'A asks what B would like to drink.',
  ],
  [
    'A　すみません、駅はどこですか。\nB　銀行の右です。',
    'Var ligger stationen i förhållande till banken?',
    'Which side of the bank is the station on?',
    'höger / till höger',
    'right / on the right',
    '右',
    'みぎ',
    'の右 betyder till höger om.',
    'の右 means to the right of.',
  ],
  [
    'A　何時に会いますか。\nB　七時に会いましょう。',
    'När ska de träffas?',
    'When will they meet?',
    'klockan sju / sju',
    'seven / at seven',
    '七時',
    '7',
    '何時 frågar efter klockslag.',
    '何時 asks for the time.',
  ],
  [
    'A　今日は学校に行きますか。\nB　いいえ、明日行きます。',
    'När ska B till skolan?',
    'When is B going to school?',
    'imorgon',
    'tomorrow',
    '明日',
    'あした',
    'いいえ avvisar idag.',
    'いいえ rules out today.',
  ],
  [
    'A　これはいくらですか。\nB　三百円です。',
    'Vad är priset i yen?',
    'What is the price in yen?',
    '300 yen',
    '300 yen',
    '三百円',
    '300',
    '三 är tre och 百 är hundra.',
    '三 is three and 百 is a hundred.',
  ],
  [
    'A　映画を見ませんか。\nB　いいですね。行きましょう。',
    'Vad vill A se?',
    'What does A want to see?',
    'film / en film',
    'movie / a movie',
    '映画',
    'えいが',
    'ませんか används här som en inbjudan.',
    'ませんか is an invitation here.',
  ],
]

export const practiceLessons: Lesson[] = [
  drill(
    'n5-verb-forms',
    t('Verbformer', 'Verb forms'),
    t('Jämför て, た och ない.', 'Compare て, た and ない.'),
    intro,
    'verbs',
  ),
  drill(
    'particles',
    t('Fyll i partikeln', 'Missing particles'),
    t('Läs ledtråden och fyll i luckan.', 'Use the clue to fill in the gap.'),
    blanks.map(([front, answer, romaji, sv, en]) => ({
      front,
      answer,
      accepted: [romaji, ...(answer === 'を' ? ['wo'] : [])],
      optionGroup: 'particles',
      prompt: t(sv, en),
      explanation: front.replace('＿', answer) + ' · ' + t(sv, en),
      example: front.replace('＿', answer),
    })),
  ),
  drill(
    'sentences',
    t('Bygg meningar', 'Sentence builder'),
    t('Använd ordbrickor eller skriv själv.', 'Arrange word tiles or type the sentence.'),
    sentences.map(([parts, kana, romaji, sv, en]) => ({
      front: t(sv, en),
      frontLanguage: lang,
      answer: parts.replaceAll(' ', '') + '。',
      accepted: [kana, romaji, kana.replace('といれ', 'トイレ')],
      tokens: parts.split(' '),
      optionGroup: 'sentence',
      prompt: t('Säg det på japanska i artig form.', 'Say it in polite Japanese.'),
      explanation: kana + ' · ' + romaji,
    })),
  ),
  ...conjugations,
  drill(
    'dialogues',
    t('Korta samtal', 'Short dialogues'),
    t('Läs båda replikerna eller lyssna först.', 'Read both lines or listen first.'),
    dialogues.map(([front, sv, en, a, b, ja, alt, svTip, enTip]) => ({
      front,
      prompt: t(sv, en),
      answer: t(a, b),
      accepted: [ja, alt],
      optionGroup: 'dialogues',
      audio: front.replace(/[AB]　/g, ''),
      explanation: ja + ' · ' + t(svTip, enTip),
    })),
    'reading',
  ),
]

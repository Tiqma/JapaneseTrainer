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
  frontLanguage?: 'ja' | 'sv'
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

function kanaCards(
  lessonId: string,
  skill: 'hiragana' | 'katakana',
  rows: [string, string][],
): LearningCard[] {
  const alternateRomaji: Record<string, string[]> = {
    shi: ['si'], chi: ['ti'], tsu: ['tu'], fu: ['hu'], ji: ['zi'],
    di: ['ji', 'zi'], du: ['zu'], sha: ['sya'], shu: ['syu'], sho: ['syo'],
    cha: ['tya'], chu: ['tyu'], cho: ['tyo'], ja: ['zya', 'jya'], ju: ['zyu', 'jyu'], jo: ['zyo', 'jyo'],
  }
  return rows.map(([front, answer]) => ({
    id: `${lessonId}-${front}`,
    skill,
    front,
    prompt: 'Skriv ljudet med romaji eller välj ett svar.',
    answer: front === 'を' || front === 'ヲ' ? 'wo' : answer,
    ...(front === 'を' || front === 'ヲ' ? { accepted: ['o'] } : front === 'ぢ' || front === 'ヂ' ? { accepted: ['di', 'zi'] } : alternateRomaji[answer] ? { accepted: alternateRomaji[answer] } : {}),
    explanation: front === 'を' || front === 'ヲ'
      ? 'Tecknet skrivs ofta wo i romaji men uttalas vanligtvis o när det används som partikel.'
      : front === 'ぢ' || front === 'ヂ'
        ? 'ぢ skrivs ofta ji i vanlig Hepburn-romaji men kan skrivas di i inlärningstabeller; det är ovanligt och skiljs i stavning från じ.'
        : `${front} motsvarar ljudet ${answer}. Försök känna igen tecknet direkt; romaji är ett tillfälligt stöd.`,
  }))
}

type CardRow = [front: string, answer: string, prompt: string, note?: string, accepted?: string[], frontLanguage?: 'ja' | 'sv']

function cards(skill: LearningSkill, lessonId: string, rows: CardRow[]): LearningCard[] {
  return rows.map(([front, answer, prompt, note, accepted, frontLanguage], index) => ({
    id: `${lessonId}-${index + 1}`,
    skill,
    front,
    prompt,
    answer,
    ...(accepted?.length ? { accepted } : {}),
    ...(frontLanguage ? { frontLanguage } : {}),
    explanation: note ?? `Svar: ${answer}. Läs hela uttrycket och lägg märke till hur det används i sammanhang.`,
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
  return { id, unit, level, title, summary, objective, minutes: Math.max(3, Math.ceil(lessonCards.length * 0.65)), cards: lessonCards }
}

const hiraVowels: [string, string][] = [['あ', 'a'], ['い', 'i'], ['う', 'u'], ['え', 'e'], ['お', 'o']]
const hiraK: [string, string][] = [['か', 'ka'], ['き', 'ki'], ['く', 'ku'], ['け', 'ke'], ['こ', 'ko']]
const hiraS: [string, string][] = [['さ', 'sa'], ['し', 'shi'], ['す', 'su'], ['せ', 'se'], ['そ', 'so']]
const hiraT: [string, string][] = [['た', 'ta'], ['ち', 'chi'], ['つ', 'tsu'], ['て', 'te'], ['と', 'to']]
const hiraN: [string, string][] = [['な', 'na'], ['に', 'ni'], ['ぬ', 'nu'], ['ね', 'ne'], ['の', 'no']]
const hiraH: [string, string][] = [['は', 'ha'], ['ひ', 'hi'], ['ふ', 'fu'], ['へ', 'he'], ['ほ', 'ho']]
const hiraM: [string, string][] = [['ま', 'ma'], ['み', 'mi'], ['む', 'mu'], ['め', 'me'], ['も', 'mo']]
const hiraY: [string, string][] = [['や', 'ya'], ['ゆ', 'yu'], ['よ', 'yo']]
const hiraR: [string, string][] = [['ら', 'ra'], ['り', 'ri'], ['る', 'ru'], ['れ', 're'], ['ろ', 'ro']]
const hiraW: [string, string][] = [['わ', 'wa'], ['を', 'o'], ['ん', 'n']]
const hiraDakuten: [string, string][] = [
  ['が', 'ga'], ['ぎ', 'gi'], ['ぐ', 'gu'], ['げ', 'ge'], ['ご', 'go'],
  ['ざ', 'za'], ['じ', 'ji'], ['ず', 'zu'], ['ぜ', 'ze'], ['ぞ', 'zo'],
  ['だ', 'da'], ['ぢ', 'ji'], ['づ', 'zu'], ['で', 'de'], ['ど', 'do'],
  ['ば', 'ba'], ['び', 'bi'], ['ぶ', 'bu'], ['べ', 'be'], ['ぼ', 'bo'],
]
const hiraP: [string, string][] = [['ぱ', 'pa'], ['ぴ', 'pi'], ['ぷ', 'pu'], ['ぺ', 'pe'], ['ぽ', 'po']]
const hiraCombos: [string, string][] = [
  ['きゃ', 'kya'], ['きゅ', 'kyu'], ['きょ', 'kyo'], ['しゃ', 'sha'], ['しゅ', 'shu'], ['しょ', 'sho'],
  ['ちゃ', 'cha'], ['ちゅ', 'chu'], ['ちょ', 'cho'], ['にゃ', 'nya'], ['にゅ', 'nyu'], ['にょ', 'nyo'],
  ['ひゃ', 'hya'], ['ひゅ', 'hyu'], ['ひょ', 'hyo'], ['みゃ', 'mya'], ['みゅ', 'myu'], ['みょ', 'myo'],
  ['りゃ', 'rya'], ['りゅ', 'ryu'], ['りょ', 'ryo'], ['ぎゃ', 'gya'], ['ぎゅ', 'gyu'], ['ぎょ', 'gyo'],
  ['じゃ', 'ja'], ['じゅ', 'ju'], ['じょ', 'jo'], ['びゃ', 'bya'], ['びゅ', 'byu'], ['びょ', 'byo'], ['ぴゃ', 'pya'], ['ぴゅ', 'pyu'], ['ぴょ', 'pyo'],
]

const kataVowels: [string, string][] = [['ア', 'a'], ['イ', 'i'], ['ウ', 'u'], ['エ', 'e'], ['オ', 'o']]
const kataK: [string, string][] = [['カ', 'ka'], ['キ', 'ki'], ['ク', 'ku'], ['ケ', 'ke'], ['コ', 'ko']]
const kataS: [string, string][] = [['サ', 'sa'], ['シ', 'shi'], ['ス', 'su'], ['セ', 'se'], ['ソ', 'so']]
const kataT: [string, string][] = [['タ', 'ta'], ['チ', 'chi'], ['ツ', 'tsu'], ['テ', 'te'], ['ト', 'to']]
const kataN: [string, string][] = [['ナ', 'na'], ['ニ', 'ni'], ['ヌ', 'nu'], ['ネ', 'ne'], ['ノ', 'no']]
const kataH: [string, string][] = [['ハ', 'ha'], ['ヒ', 'hi'], ['フ', 'fu'], ['ヘ', 'he'], ['ホ', 'ho']]
const kataM: [string, string][] = [['マ', 'ma'], ['ミ', 'mi'], ['ム', 'mu'], ['メ', 'me'], ['モ', 'mo']]
const kataYR: [string, string][] = [['ヤ', 'ya'], ['ユ', 'yu'], ['ヨ', 'yo'], ['ラ', 'ra'], ['リ', 'ri'], ['ル', 'ru'], ['レ', 're'], ['ロ', 'ro']]
const kataW: [string, string][] = [['ワ', 'wa'], ['ヲ', 'o'], ['ン', 'n']]
const kataDaku: [string, string][] = [['ガ', 'ga'], ['ギ', 'gi'], ['グ', 'gu'], ['ゲ', 'ge'], ['ゴ', 'go'], ['ザ', 'za'], ['ジ', 'ji'], ['ズ', 'zu'], ['ゼ', 'ze'], ['ゾ', 'zo'], ['ダ', 'da'], ['ヂ', 'ji'], ['ヅ', 'zu'], ['デ', 'de'], ['ド', 'do'], ['バ', 'ba'], ['ビ', 'bi'], ['ブ', 'bu'], ['ベ', 'be'], ['ボ', 'bo'], ['パ', 'pa'], ['ピ', 'pi'], ['プ', 'pu'], ['ペ', 'pe'], ['ポ', 'po']]
const kataCombos: [string, string][] = hiraCombos.map(([hira, romaji]) => [Array.from(hira).map((character) => String.fromCharCode(character.charCodeAt(0) + 96)).join(''), romaji])

export const bodyParts: BodyPartTerm[] = [
  { id: 'head', kanji: '頭', kana: 'あたま', romaji: 'atama', meaning: 'huvud', accepted: ['huvudet'], view: 'both', zone: 'head' },
  { id: 'face', kanji: '顔', kana: 'かお', romaji: 'kao', meaning: 'ansikte', accepted: ['ansiktet'], view: 'front', zone: 'face' },
  { id: 'eyes', kanji: '目', kana: 'め', romaji: 'me', meaning: 'öga', accepted: ['ögon', 'ögat'], view: 'front', zone: 'eyes' },
  { id: 'ears', kanji: '耳', kana: 'みみ', romaji: 'mimi', meaning: 'öra', accepted: ['öron', 'örat'], view: 'both', zone: 'ears' },
  { id: 'nose', kanji: '鼻', kana: 'はな', romaji: 'hana', meaning: 'näsa', accepted: ['näsan'], view: 'front', zone: 'nose' },
  { id: 'mouth', kanji: '口', kana: 'くち', romaji: 'kuchi', meaning: 'mun', accepted: ['munnen'], view: 'front', zone: 'mouth' },
  { id: 'neck', kanji: '首', kana: 'くび', romaji: 'kubi', meaning: 'hals', accepted: ['nacke', 'nacken'], view: 'both', zone: 'neck' },
  { id: 'shoulder', kanji: '肩', kana: 'かた', romaji: 'kata', meaning: 'axel', accepted: ['axeln', 'skuldra'], view: 'both', zone: 'shoulders' },
  { id: 'arm', kanji: '腕', kana: 'うで', romaji: 'ude', meaning: 'arm', accepted: ['armen'], view: 'both', zone: 'arms' },
  { id: 'hand', kanji: '手', kana: 'て', romaji: 'te', meaning: 'hand', accepted: ['handen'], view: 'both', zone: 'hands' },
  { id: 'stomach', kanji: 'お腹', kana: 'おなか', romaji: 'onaka', meaning: 'mage', accepted: ['magen'], view: 'front', zone: 'stomach' },
  { id: 'back', kanji: '背中', kana: 'せなか', romaji: 'senaka', meaning: 'rygg', accepted: ['ryggen'], view: 'back', zone: 'back' },
  { id: 'leg', kanji: '脚', kana: 'あし', romaji: 'ashi', meaning: 'ben', accepted: ['benet', 'benen'], view: 'both', zone: 'legs' },
  { id: 'foot', kanji: '足', kana: 'あし', romaji: 'ashi', meaning: 'fot', accepted: ['foten', 'fötter'], view: 'both', zone: 'feet' },
]

export const spatialTerms: SpatialTerm[] = [
  { id: 'above', kanji: '上', kana: 'うえ', romaji: 'ue', meaning: 'ovanför / på', example: '本は机の上にあります。', exampleRomaji: 'Hon wa tsukue no ue ni arimasu.', exampleMeaning: 'Boken ligger på bordet.' },
  { id: 'below', kanji: '下', kana: 'した', romaji: 'shita', meaning: 'under / nedanför', example: '猫はテーブルの下にいます。', exampleRomaji: 'Neko wa teeburu no shita ni imasu.', exampleMeaning: 'Katten är under bordet.' },
  { id: 'right', kanji: '右', kana: 'みぎ', romaji: 'migi', meaning: 'till höger', example: '駅は銀行の右にあります。', exampleRomaji: 'Eki wa ginkō no migi ni arimasu.', exampleMeaning: 'Stationen ligger till höger om banken.' },
  { id: 'left', kanji: '左', kana: 'ひだり', romaji: 'hidari', meaning: 'till vänster', example: '店は駅の左にあります。', exampleRomaji: 'Mise wa eki no hidari ni arimasu.', exampleMeaning: 'Butiken ligger till vänster om stationen.' },
  { id: 'in-front', kanji: '前', kana: 'まえ', romaji: 'mae', meaning: 'framför', example: '本屋は学校の前にあります。', exampleRomaji: 'Honya wa gakkō no mae ni arimasu.', exampleMeaning: 'Bokhandeln ligger framför skolan.' },
  { id: 'behind', kanji: '後ろ', kana: 'うしろ', romaji: 'ushiro', meaning: 'bakom', example: '公園は駅の後ろにあります。', exampleRomaji: 'Kōen wa eki no ushiro ni arimasu.', exampleMeaning: 'Parken ligger bakom stationen.' },
  { id: 'inside', kanji: '中', kana: 'なか', romaji: 'naka', meaning: 'inuti', example: '犬は車の中にいます。', exampleRomaji: 'Inu wa kuruma no naka ni imasu.', exampleMeaning: 'Hunden är inne i bilen.' },
  { id: 'outside', kanji: '外', kana: 'そと', romaji: 'soto', meaning: 'utanför', example: '子どもは家の外にいます。', exampleRomaji: 'Kodomo wa ie no soto ni imasu.', exampleMeaning: 'Barnet är utanför huset.' },
  { id: 'next-to', kanji: '隣', kana: 'となり', romaji: 'tonari', meaning: 'bredvid', example: 'カフェは駅の隣にあります。', exampleRomaji: 'Kafe wa eki no tonari ni arimasu.', exampleMeaning: 'Kaféet ligger bredvid stationen.' },
  { id: 'near', kanji: '近く', kana: 'ちかく', romaji: 'chikaku', meaning: 'nära', example: '公園は駅の近くにあります。', exampleRomaji: 'Kōen wa eki no chikaku ni arimasu.', exampleMeaning: 'Parken ligger nära stationen.' },
  { id: 'far', kanji: '遠く', kana: 'とおく', romaji: 'tōku', meaning: 'långt bort', example: '病院は学校から遠いです。', exampleRomaji: 'Byōin wa gakkō kara tōi desu.', exampleMeaning: 'Sjukhuset ligger långt från skolan.' },
  { id: 'between', kanji: '間', kana: 'あいだ', romaji: 'aida', meaning: 'mellan', example: '駅は銀行と公園の間にあります。', exampleRomaji: 'Eki wa ginkō to kōen no aida ni arimasu.', exampleMeaning: 'Stationen ligger mellan banken och parken.' },
]

export const drivingCommands: DrivingCommand[] = [
  { id: 'drive-straight', phrase: 'まっすぐ進んでください。', kana: 'まっすぐ すすんでください', romaji: 'Massugu susunde kudasai.', meaning: 'Fortsätt rakt fram, tack.', action: 'straight' },
  { id: 'drive-right', phrase: '次の角を右に曲がってください。', kana: 'つぎのかどを みぎに まがってください', romaji: 'Tsugi no kado o migi ni magatte kudasai.', meaning: 'Sväng höger vid nästa hörn, tack.', action: 'right' },
  { id: 'drive-straight-crossing', phrase: '交差点をまっすぐ進んでください。', kana: 'こうさてんを まっすぐ すすんでください', romaji: 'Kōsaten o massugu susunde kudasai.', meaning: 'Fortsätt rakt genom korsningen, tack.', action: 'straight' },
  { id: 'drive-left', phrase: '左に曲がってください。', kana: 'ひだりに まがってください', romaji: 'Hidari ni magatte kudasai.', meaning: 'Sväng vänster, tack.', action: 'left' },
  { id: 'drive-right-again', phrase: '次の角を右に曲がってください。', kana: 'つぎのかどを みぎに まがってください', romaji: 'Tsugi no kado o migi ni magatte kudasai.', meaning: 'Sväng höger vid nästa hörn, tack.', action: 'right' },
  { id: 'drive-stop', phrase: 'ここで止まってください。', kana: 'ここで とまってください', romaji: 'Koko de tomatte kudasai.', meaning: 'Stanna här, tack.', action: 'stop' },
]

export const lessons: Lesson[] = [
  lesson('hira-vowels', 'ひらがな · Hiragana', 'GRUND', 'Vokalerna', 'Möt de fem grundljuden och lär dig skilja tecknen åt.', 'Känna igen あいうえお utan att behöva räkna upp raden.', kanaCards('hira-vowels', 'hiragana', hiraVowels)),
  lesson('hira-k', 'ひらがな · Hiragana', 'GRUND', 'K-raden', 'Kombinera k-ljudet med de fem vokalerna.', 'Läsa かきくけこ med ett jämnt, kort vokalljud.', kanaCards('hira-k', 'hiragana', hiraK)),
  lesson('hira-s', 'ひらがな · Hiragana', 'GRUND', 'S-raden', 'Lär dig s-raden och det viktiga し (shi).', 'Skilja し (shi) från ち (chi) och つ (tsu).', kanaCards('hira-s', 'hiragana', hiraS)),
  lesson('hira-first-words', 'ひらがな · Läsning', 'GRUND', 'Läs dina första ord', 'Sätt redan kända tecken ihop till ord. Läs med ljuden, inte genom att ljuda varje bokstav på svenska.', 'Läsa korta ord med hiragana direkt.', cards('reading', 'hira-first-words', [
    ['すし', 'sushi', 'Skriv uttalet med romaji.', 'す + し läses su-shi; säg mororna jämnt.'],
    ['かさ', 'kasa', 'Skriv uttalet med romaji.', 'か + さ läses ka-sa.'],
    ['あさ', 'asa', 'Skriv uttalet med romaji.', 'あさ betyder morgon; två öppna moror a-sa.'],
    ['ここ', 'koko', 'Skriv uttalet med romaji.', 'ここ betyder här; samma tecken upprepas.'],
  ])),
  lesson('hira-t', 'ひらがな · Hiragana', 'GRUND', 'T-raden', 'Möt ち (chi) och つ (tsu), två tecken som ofta blandas ihop.', 'Känna igen hela t-raden.', kanaCards('hira-t', 'hiragana', hiraT)),
  lesson('hira-n', 'ひらがな · Hiragana', 'GRUND', 'N-raden', 'Läs na-, ni-, nu-, ne- och no-ljuden.', 'Hitta skillnaden mellan に, ぬ och ね.', kanaCards('hira-n', 'hiragana', hiraN)),
  lesson('hira-hm', 'ひらがな · Hiragana', 'GRUND', 'H- och M-raderna', 'Lär dig två tydliga rader och uttalet ふ (fu).', 'Känna igen はひふへほ och まみむめも.', [...kanaCards('hira-hm', 'hiragana', hiraH), ...kanaCards('hira-hm', 'hiragana', hiraM)]),
  lesson('hira-yrwn', 'ひらがな · Hiragana', 'GRUND', 'Y, R, W och ん', 'Avsluta grundtabellen; を uttalas oftast o som partikel.', 'Läsa hela den grundläggande hiraganatabellen.', [...kanaCards('hira-yrwn', 'hiragana', hiraY), ...kanaCards('hira-yrwn', 'hiragana', hiraR), ...kanaCards('hira-yrwn', 'hiragana', hiraW)]),
  lesson('hira-daku', 'ひらがな · Hiragana', 'GRUND', 'Dakuten: tonande ljud', 'Två små markeringar gör många k-, s-, t- och h-ljud tonande.', 'Känna igen ljudförändringen: か→が, さ→ざ, は→ば.', kanaCards('hira-daku', 'hiragana', hiraDakuten)),
  lesson('hira-p', 'ひらがな · Hiragana', 'GRUND', 'Handakuten: p-ljud', 'En liten ring på h-raden ger p-ljud.', 'Känna igen alla fem p-tecken.', kanaCards('hira-p', 'hiragana', hiraP)),
  lesson('hira-combos', 'ひらがな · Hiragana', 'GRUND', 'Kombinerade ljud', 'Litet ゃ, ゅ eller ょ bildar en enda mora med tecknet före.', 'Läsa kombinationer som きゃ (kya), inte ki-ya.', kanaCards('hira-combos', 'hiragana', hiraCombos)),
  lesson('hira-reading', 'ひらがな · Läsning', 'GRUND', 'Långa ljud och liten っ', 'Liten っ markerar en kort paus/dubbel konsonant. Långa vokaler tar tid.', 'Höra skillnaden mellan en och två moror.', cards('reading', 'hira-reading', [
    ['きって', 'kitte', 'Skriv uttalet med romaji.', 'Lilla っ markerar en kort paus före t: ki-tte.'],
    ['がっこう', 'gakkou', 'Skriv uttalet med romaji.', 'Lilla っ fördubblar k-ljudet; う förlänger vokalen i många ord.'],
    ['おかあさん', 'okaasan', 'Skriv uttalet med romaji.', 'あ förlänger a-ljudet: o-kaa-san.'],
    ['しんぶん', 'shinbun', 'Skriv uttalet med romaji.', 'ん är en egen mora; dess uttal anpassas något efter nästa ljud.'],
    ['きょう', 'kyou', 'Skriv uttalet med romaji.', 'きょ är en kombination; う förlänger ofta o-ljudet.'],
  ])),
  lesson('kata-vowels', 'カタカナ · Katakana', 'GRUND', 'Katakana: vokaler och K-raden', 'Katakana används bland annat för lånord, namn och betoning.', 'Känna igen ア イ ウ エ オ och カ キ ク ケ コ.', kanaCards('kata-vowels', 'katakana', [...kataVowels, ...kataK])),
  lesson('kata-stn', 'カタカナ · Katakana', 'GRUND', 'S-, T- och N-raderna', 'Samma grundljud som hiragana, nya former.', 'Läsa シ, ツ och ソ utan att blanda ihop dem.', kanaCards('kata-stn', 'katakana', [...kataS, ...kataT, ...kataN])),
  lesson('kata-hm', 'カタカナ · Katakana', 'GRUND', 'H-, M-, Y-, R- och W-raderna', 'Öva formerna för h, m, y, r och w; ン är tecknet för n.', 'Känna igen vanliga katakanaformer inklusive ワ, ヲ och ン.', kanaCards('kata-hm', 'katakana', [...kataH, ...kataM, ...kataYR, ...kataW])),
  lesson('kata-daku', 'カタカナ · Katakana', 'GRUND', 'Tonande katakana', 'Dakuten och handakuten fungerar som i hiragana.', 'Läsa ガ, ザ, バ och パ-raderna.', kanaCards('kata-daku', 'katakana', kataDaku)),
  lesson('kata-combos', 'カタカナ · Katakana', 'GRUND', 'Kombinerade katakana', 'Litet ャ, ュ eller ョ kombineras med tecknet före till en mora.', 'Känna igen kombinationer som キャ (kya) och ショ (sho).', kanaCards('kata-combos', 'katakana', kataCombos)),
  lesson('kata-special', 'カタカナ · Katakana', 'GRUND', 'Lånljud och liten ッ', 'Små vokaler hjälper till att skriva många främmande ljud; ッ markerar en kort paus.', 'Läsa vanliga katakana-ljud i lånord.', cards('reading', 'kata-special', [
    ['ファ', 'fa', 'Skriv uttalet med romaji.', 'フ + litet ァ återger ljudet fa.'],
    ['ティ', 'ti', 'Skriv uttalet med romaji.', 'チ + litet ィ används för att återge ti-ljud i lånord.'],
    ['ヴァ', 'va', 'Skriv uttalet med romaji.', 'ヴ med litet ァ återger va; användningen varierar mellan ord.'],
    ['ベッド', 'beddo', 'Skriv uttalet med romaji.', 'Lilla ッ markerar en kort paus/dubbel konsonant.'],
    ['メール', 'meeru', 'Skriv uttalet med romaji.', 'ー markerar en lång vokal; uttalet är ungefär mēru.'],
  ])),
  lesson('kata-loanwords', 'カタカナ · Läsning', 'GRUND', 'Låneord och långt streck', 'Katakana använder ー för att markera en lång vokal.', 'Läsa vanliga lånord i hela ord, inte bara tecken för tecken.', cards('reading', 'kata-loanwords', [
    ['コーヒー', 'kōhī', 'Skriv uttalet med romaji.', 'ー förlänger vokalen som står före: kōhī. Du kan också skriva koohii eller kouhii.', ['koohii', 'kouhii']],
    ['ホテル', 'hoteru', 'Skriv uttalet med romaji.', 'Låneordet “hotel” skrivs efter japanskt ljudmönster.'],
    ['テレビ', 'terebi', 'Skriv uttalet med romaji.', 'Lånordet “TV”; japanska använder vokaler mellan konsonanter.'],
    ['スーパー', 'suupaa', 'Skriv uttalet med romaji.', 'Två långa vokaler markeras här med ー.'],
    ['タクシー', 'takushii', 'Skriv uttalet med romaji.', 'シ = shi; ー förlänger det sista i-ljudet.'],
  ])),
  lesson('n5-greetings', 'ことば · Ord i vardagen', 'N5 · ungefärlig nivå', 'Vardagliga ord', 'Lär in vanliga ord som små betydelsepaket; läs dem högt om du kan.', 'Hämta betydelsen från japanskan utan att först översätta tecken för tecken.', cards('vocabulary', 'n5-greetings', [
    ['水（みず）', 'vatten', 'Vad betyder ordet?', 'みず betyder vatten. Kanji får ofta olika läsningar i olika ord.'],
    ['本（ほん）', 'bok', 'Vad betyder ordet?', 'ほん betyder bok. Samma ord kan också ingå i andra betydelser.'],
    ['人（ひと）', 'person', 'Vad betyder ordet?', 'ひと betyder person/människa.'],
    ['今日（きょう）', 'idag', 'Vad betyder ordet?', 'きょう betyder idag; läsningen syns inte genom att läsa varje kanji separat.'],
    ['学校（がっこう）', 'skola', 'Vad betyder ordet?', 'がっこう betyder skola; notera lilla っ i läsningen.'],
    ['学生（がくせい）', 'student', 'Vad betyder ordet?', 'がくせい betyder student/elev.'],
  ])),
  lesson('n5-greetings-2', 'ことば · Ord i vardagen', 'N5 · ungefärlig nivå', 'Hälsningar och småord', 'Korta uttryck lärs bäst som hela fraser, med relation och situation i åtanke.', 'Känna igen några vanliga hälsningar och artiga uttryck.', cards('vocabulary', 'n5-greetings-2', [
    ['おはようございます', 'god morgon', 'Vad betyder hälsningen?', 'En artig morgonhälsning; おはよう är en mer vardaglig variant.'],
    ['こんにちは', 'hej', 'Vad betyder uttrycket?', 'En vanlig hälsning dagtid.'],
    ['こんばんは', 'god kväll', 'Vad betyder hälsningen?', 'En vanlig hälsning på kvällen.'],
    ['ありがとう', 'tack', 'Vad betyder uttrycket?', 'ありがとう är vardagligt; ありがとうございます är artigare.'],
    ['すみません', 'ursäkta', 'Vad kan すみません betyda?', 'Används bland annat för att få någons uppmärksamhet eller be om ursäkt.'],
    ['お願いします（おねがいします）', 'snälla / jag ber dig', 'Vad uttrycker frasen?', 'En artig fras i förfrågningar; den exakta svenska motsvarigheten beror på situationen.'],
  ])),
  lesson('n5-people', 'ことば · Ord i vardagen', 'N5 · ungefärlig nivå', 'Människor och familj', 'Familjeord ändrar ofta form beroende på om du talar om din egen eller någon annans familj.', 'Känna igen vanliga ord för människor och familj.', cards('vocabulary', 'n5-people', [
    ['友達（ともだち）', 'vän', 'Vad betyder ordet?', 'ともだち betyder vän.'],
    ['家族（かぞく）', 'familj', 'Vad betyder ordet?', 'かぞく betyder familj.'],
    ['母（はは）', 'min mor', 'Vad betyder 母 när jag talar om min egen familj?', 'はは används ofta om ens egen mor när man talar med andra; お母さん används ofta till/om andras mor.'],
    ['父（ちち）', 'min far', 'Vad betyder 父 när jag talar om min egen familj?', 'ちち används ofta om ens egen far när man talar med andra; お父さん används ofta till/om andras far.'],
    ['子ども（こども）', 'barn', 'Vad betyder ordet?', 'こども betyder barn.'],
    ['先生（せんせい）', 'lärare', 'Vad betyder ordet?', 'せんせい är en titel för lärare och andra yrkesroller; användningen beror på sammanhang.'],
  ])),
  lesson('n5-places', 'ことば · Ord i vardagen', 'N5 · ungefärlig nivå', 'Platser omkring dig', 'Lär ord för platser tillsammans med partikelmönster som に行きます och で勉強します.', 'Känna igen vanliga platser i korta meningar.', cards('vocabulary', 'n5-places', [
    ['駅（えき）', 'station', 'Vad betyder ordet?', 'えき betyder station.'],
    ['店（みせ）', 'butik', 'Vad betyder ordet?', 'みせ betyder butik/affär.'],
    ['家（いえ）', 'hus / hem', 'Vad betyder ordet?', 'いえ betyder hus/hem; うち är också vanligt för hem i vissa sammanhang.', ['hus', 'hem']],
    ['図書館（としょかん）', 'bibliotek', 'Vad betyder ordet?', 'としょかん betyder bibliotek.'],
    ['会社（かいしゃ）', 'företag', 'Vad betyder ordet?', 'かいしゃ betyder företag; beroende på sammanhang kan det syfta på arbetsplatsen.'],
    ['病院（びょういん）', 'sjukhus', 'Vad betyder ordet?', 'びょういん betyder sjukhus.'],
  ])),
  lesson('n5-food', 'ことば · Ord i vardagen', 'N5 · ungefärlig nivå', 'Mat och dryck', 'Lär ord i små temagrupper och koppla dem till vanliga verb som 食べる och 飲む.', 'Känna igen mat- och dryckesord.', cards('vocabulary', 'n5-food', [
    ['ご飯（ごはん）', 'ris / måltid', 'Vad kan ご飯 betyda?', 'Betyder kokt ris och används också ofta om en måltid.', ['ris', 'måltid', 'kokt ris']],
    ['お茶（おちゃ）', 'te', 'Vad betyder ordet?', 'おちゃ betyder te.'],
    ['魚（さかな）', 'fisk', 'Vad betyder ordet?', 'さかな betyder fisk.'],
    ['肉（にく）', 'kött', 'Vad betyder ordet?', 'にく betyder kött.'],
    ['野菜（やさい）', 'grönsaker', 'Vad betyder ordet?', 'やさい betyder grönsaker.'],
    ['朝ご飯（あさごはん）', 'frukost', 'Vad betyder ordet?', 'Bokstavligt ungefär morgonmåltid; vanligt ord för frukost.'],
  ])),
  lesson('n5-actions', 'ことば · Ord i vardagen', 'N5 · ungefärlig nivå', 'Vanliga handlingar', 'Se verb som ord i sig och öva deras betydelse innan du lägger på fler böjningsmönster.', 'Känna igen några vanliga verb i grundform.', cards('vocabulary', 'n5-actions', [
    ['行く（いく）', 'gå / åka', 'Vad betyder verbet?', 'いく kan betyda gå eller åka beroende på färdsätt och sammanhang.', ['gå', 'åka']],
    ['来る（くる）', 'komma', 'Vad betyder verbet?', 'くる är ett oregelbundet verb; lägg märke till att läsningen ändras i böjning.'],
    ['見る（みる）', 'se / titta på', 'Vad betyder verbet?', 'みる kan betyda se eller titta på.'],
    ['読む（よむ）', 'läsa', 'Vad betyder verbet?', 'よむ betyder läsa.'],
    ['聞く（きく）', 'lyssna / fråga', 'Vad kan 聞く betyda?', 'きく kan betyda lyssna/höra eller fråga beroende på sammanhang.', ['lyssna', 'höra', 'fråga']],
    ['買う（かう）', 'köpa', 'Vad betyder verbet?', 'かう betyder köpa.'],
  ])),
  lesson('n5-body-parts', 'ことば · Kroppen', 'N5 · ungefärlig nivå', 'Kroppen: peka, lyssna och lär', 'Utforska en interaktiv kroppskarta. Håll pekaren över en kroppsdel, fokusera med tangentbordet eller tryck för att se och höra ordet.', 'Känna igen vanliga kroppsdelar med kanji/kana och romaji som stöd.', bodyParts.map((part) => ({
    id: `n5-body-parts-${part.id}`,
    skill: 'vocabulary' as const,
    optionGroup: 'body-parts',
    front: `${part.kanji}（${part.kana}）`,
    prompt: 'Vad betyder kroppsdelen?',
    answer: part.meaning,
    ...(part.accepted ? { accepted: part.accepted } : {}),
    explanation: `${part.kana} (${part.romaji}) betyder ${part.meaning}. Lär ordet tillsammans med kroppskartan.`,
  }))),
  lesson('n5-directions', 'ことば · Lägesord', 'N5 · ungefärlig nivå', 'Förklara var något finns', 'Utforska en liten platskarta och öva på att säga hela meningar: ovanpå, under, bredvid, framför och bakom.', 'Beskriva plats på japanska med の, に och あります / います.', spatialTerms.map((term) => ({
    id: `n5-directions-${term.id}`,
    skill: 'vocabulary' as const,
    optionGroup: 'directions',
    front: term.exampleMeaning,
    frontLanguage: 'sv' as const,
    prompt: 'Skriv meningen på japanska.',
    answer: term.example,
    explanation: `${term.kanji}（${term.kana}, ${term.romaji}）betyder ${term.meaning}. Exempel: ${term.exampleRomaji}`,
  }))),
  lesson('n5-driving-game', 'ことば · Bilresan', 'N5 · ungefärlig nivå', 'Bilresan: följ passagerarens instruktioner', 'Du kör en kort runda. Lyssna eller läs på japanska och välj om du ska köra rakt, svänga eller stanna.', 'Känna igen enkla japanska vägbeskrivningar som 右に曲がってください。', drivingCommands.map((command) => ({
    id: `n5-driving-game-${command.id}`,
    skill: 'vocabulary' as const,
    optionGroup: 'driving-directions',
    front: command.phrase,
    prompt: 'Vad ber passageraren dig att göra?',
    answer: command.action,
    explanation: `${command.kana} · ${command.romaji} — ${command.meaning}`,
  }))),
  lesson('n5-adjectives-words', 'ことば · Ord i vardagen', 'N5 · ungefärlig nivå', 'Motsatser som beskriver', 'Lär adjektiv i par; tänk på att i-adjektiv och na-adjektiv böjs olika.', 'Känna igen vanliga beskrivande ord.', cards('vocabulary', 'n5-adjectives-words', [
    ['大きい（おおきい）', 'stor', 'Vad betyder ordet?', 'おおきい är ett い-adjektiv som betyder stor.'],
    ['小さい（ちいさい）', 'liten', 'Vad betyder ordet?', 'ちいさい är ett い-adjektiv som betyder liten.'],
    ['新しい（あたらしい）', 'ny', 'Vad betyder ordet?', 'あたらしい är ett い-adjektiv som betyder ny.'],
    ['古い（ふるい）', 'gammal', 'Vad betyder 古い om ett föremål?', 'ふるい betyder gammal/äldre om saker; det används inte normalt om människor.'],
    ['好き（すき）', 'tycka om', 'Vad betyder 好き?', 'すき är ett na-adjektiv. Japanska uttrycker ofta “tycka om” med 好きです och markerar det man gillar med が.'],
    ['おいしい', 'god / välsmakande', 'Vad betyder ordet?', 'おいしい är ett い-adjektiv som beskriver något gott att äta/dricka.'],
  ])),
  lesson('n5-copula', '文法 · Grammatik', 'N5 · ungefärlig nivå', 'Säg vad något är: です', 'Japanska lämnar ofta subjektet osagt när det framgår. Svensk översättning kan därför lägga till ord.', 'Förstå artiga påståenden och frågor med です / ですか.', cards('grammar', 'n5-copula', [
    ['わたしは学生です。', 'Jag är student.', 'Vad betyder meningen?', 'です ger ett artigt påstående. わたし (jag) kan utelämnas när sammanhanget är tydligt.'],
    ['田中さんは先生です。', 'Tanaka är lärare.', 'Översätt meningen.', 'さん är en artig titel efter namn. は markerar ämnet och uttalas wa.'],
    ['学生ですか。', 'Är du student?', 'Vad gör meningen till en fråga?', 'か i slutet markerar en artig ja/nej-fråga. Subjektet framgår av samtalet.'],
    ['いいえ、学生ではありません。', 'Nej, jag är inte student.', 'Välj den bästa översättningen.', 'ではありません är en artig negation av substantiv/adjektiv-nomen, inte en verbform.'],
  ])),
  lesson('n5-particles-1', '文法 · Grammatik', 'N5 · ungefärlig nivå', 'Partiklar: は, の och も', 'Partikeln efter ordet visar hur det ordet fungerar i meningen.', 'Känna igen ämne, tillhörighet och “också”.', cards('grammar', 'n5-particles-1', [
    ['わたしは学生です。', 'ämne / det vi talar om', 'Vad visar partikeln は här?', 'は markerar ämnet. Den skrivs ha men uttalas wa som partikel.'],
    ['日本語の本', 'en japansk bok', 'Vad kopplar の ihop?', 'の kopplar ofta ihop två substantiv: relation, tillhörighet eller beskrivning.'],
    ['わたしも学生です。', 'Jag är också student.', 'Vad betyder も i sammanhanget?', 'も kan ersätta は för att uttrycka “också”.'],
    ['田中さんの本', 'Tanakas bok', 'Välj översättningen.', 'Nomen + の + nomen anger ofta tillhörighet; relationen avgörs av sammanhanget.'],
  ])),
  lesson('n5-demonstratives', '文法 · Grammatik', 'N5 · ungefärlig nivå', 'Peka ut saker: これ, それ, あれ', 'Välj ord efter var saken är i förhållande till den som talar och lyssnar.', 'Skilja mellan “den här”, “den där hos dig” och “den där borta”.', cards('grammar', 'n5-demonstratives', [
    ['これは本です。', 'Det här är en bok.', 'Vad betyder これ?', 'これ syftar på en sak nära den som talar; det står inte direkt framför ett substantiv.'],
    ['それは何ですか。', 'Vad är det där?', 'Vad syftar それ på?', 'それ syftar ofta på något nära den som lyssnar.'],
    ['あれは学校です。', 'Den där borta är en skola.', 'Vad betyder あれ?', 'あれ syftar ofta på något längre bort från både talaren och lyssnaren.'],
    ['この本はおもしろいです。', 'Den här boken är intressant.', 'Varför används この före 本?', 'この står framför ett substantiv; jämför med これ, som kan stå själv.'],
  ])),
  lesson('n5-particles-2', '文法 · Grammatik', 'N5 · ungefärlig nivå', 'Partiklar: を, に och で', 'Öva partiklar i hela korta meningar i stället för att memorera en svensk motsvarighet.', 'Skilja objekt, mål/tid och plats för en handling.', cards('grammar', 'n5-particles-2', [
    ['水を飲みます。', 'Jag dricker vatten.', 'Vilken roll har を?', 'を markerar ofta det direkta objektet. Det uttalas o.'],
    ['学校に行きます。', 'Jag går till skolan.', 'Vad visar に här?', 'に kan markera mål/riktning. Dess funktion varierar med verb och sammanhang.'],
    ['七時に起きます。', 'Jag går upp klockan sju.', 'Vad markerar に här?', 'に markerar ofta en specifik tidpunkt.'],
    ['図書館で本を読みます。', 'Jag läser en bok på biblioteket.', 'Vad markerar で?', 'で markerar här platsen där handlingen sker.'],
  ])),
  lesson('n5-verbs', '文法 · Grammatik', 'N5 · ungefärlig nivå', 'Verb i artig presens', 'ます-formen används i många artiga vardagssituationer.', 'Hitta verbet och förstå en kort mening i ます-stil.', cards('verbs', 'n5-verbs', [
    ['毎日、本を読みます。', 'Jag läser en bok varje dag.', 'Översätt meningen.', 'ます är artigt presens/futurum; tid förstås ofta av sammanhanget.'],
    ['水を飲みます。', 'Jag dricker vatten.', 'Vad betyder meningen?', '飲みます (のみます) betyder dricker/kommer att dricka i artig stil.'],
    ['明日、学校に行きます。', 'Jag går till skolan i morgon.', 'Vad betyder meningen?', '明日 (あした) betyder i morgon. Japanskan markerar inte framtid med en separat verbändelse här.'],
    ['何を食べますか。', 'Vad äter du?', 'Vad frågar meningen efter?', '何 (なに) betyder vad; か gör meningen till en fråga.'],
  ])),
  lesson('n5-masu-forms', '文法 · Grammatik', 'N5 · ungefärlig nivå', 'Artig negation och dåtid', 'ます-formens böjning är regelbunden och användbar i vardagliga samtal.', 'Känna igen de fyra vanliga artiga tids-/negationsformerna.', cards('verbs', 'n5-masu-forms', [
    ['飲みます', 'dricker / kommer att dricka', 'Vilken form är 飲みます?', 'Artig ます-form uttrycker icke-dåtid; sammanhanget avgör nutid eller framtid.'],
    ['飲みません', 'dricker inte / kommer inte att dricka', 'Vad uttrycker ません?', 'ません är den artiga negationen i ます-serien.'],
    ['飲みました', 'drack', 'Vad uttrycker ました?', 'ました markerar artig dåtid.'],
    ['飲みませんでした', 'drack inte', 'Vad uttrycker ませんでした?', 'ませんでした markerar artig nekad dåtid.'],
  ])),
  lesson('n5-adjectives', '文法 · Grammatik', 'N5 · ungefärlig nivå', 'Beskriv saker', 'い-adjektiv och な-adjektiv beter sig olika framför substantiv.', 'Känna igen adjektiv i korta uttryck.', cards('grammar', 'n5-adjectives', [
    ['おいしい水', 'gott vatten', 'Vad beskriver おいしい?', 'おいしい är ett い-adjektiv och står direkt före substantivet.'],
    ['静かな町', 'en lugn stad', 'Vad betyder 静かな?', '静か (しずか) är ett な-adjektiv; な används före substantivet.'],
    ['この本はおもしろいです。', 'Den här boken är intressant.', 'Översätt meningen.', 'この betyder den här + substantiv. おもしろい är ett い-adjektiv.'],
    ['高くないです。', 'Det är inte dyrt/högt.', 'Vad betyder 高くない?', 'い-adjektiv bildar vanligtvis negation genom att い blir くない.'],
  ])),
  lesson('n5-existence', '文法 · Grammatik', 'N5 · ungefärlig nivå', 'Var saker och människor finns', 'いる används vanligtvis för levande varelser; ある för saker och växter.', 'Förstå enkelt “finns/är på plats”.', cards('grammar', 'n5-existence', [
    ['猫がいます。', 'Det finns en katt.', 'Vad finns det?', 'います används vanligtvis för människor och djur.'],
    ['本があります。', 'Det finns en bok.', 'Vad finns det?', 'あります används vanligtvis för saker och växter.'],
    ['机の上に本があります。', 'Det finns en bok på bordet.', 'Var finns boken?', '上 (うえ) betyder ovanpå/ovanför. の kopplar ihop plats och sak.'],
    ['学校に先生がいます。', 'Det finns en lärare på skolan.', 'Välj den bästa översättningen.', 'に anger platsen där någon/något finns; が markerar ofta det som finns.'],
  ])),
  lesson('n5-time', 'ことば · Ord i vardagen', 'N5 · ungefärlig nivå', 'Tid och dagar', 'Memorera tiduttryck i hela meningar; klockan och kalendern har vissa oregelbundna läsningar.', 'Känna igen vanliga tidord i enkla meningar.', cards('vocabulary', 'n5-time', [
    ['今日（きょう）', 'idag', 'Vad betyder 今日?', 'きょう betyder idag; kanji kombineras till en läsning som behöver läras som ord.'],
    ['明日（あした）', 'i morgon', 'Vad betyder 明日?', 'あした betyder i morgon. En vanlig alternativ läsning i andra sammanhang är あす.'],
    ['昨日（きのう）', 'i går', 'Vad betyder 昨日?', 'きのう betyder i går.'],
    ['毎日（まいにち）', 'varje dag', 'Vad betyder 毎日?', 'まいにち betyder varje dag.'],
    ['七時（しちじ）', 'klockan sju', 'Vad betyder 七時?', '時（じ）räknar timmar; vissa sifferläsningar behöver memoreras.'],
  ])),
  lesson('n5-sentence-order', '文法 · Grammatik', 'N5 · ungefärlig nivå', 'Japansk ordföljd', 'Verb hamnar ofta i slutet. Ämne kan utelämnas när det redan är känt.', 'Förstå meningen som helhet och låt partiklarna visa rollerna.', cards('reading', 'n5-sentence-order', [
    ['わたしは水を飲みます。', 'Jag dricker vatten.', 'Översätt meningen utan att ordna den svenska ord för ord.', 'Japansk grundordföljd placerar ofta verbet sist; を markerar objektet.'],
    ['田中さんは学校に行きます。', 'Tanaka går till skolan.', 'Vad gör に i meningen?', 'に markerar här mål/plats för förflyttning.'],
    ['本を読みます。', 'Jag läser en bok.', 'Vem läser?', 'Subjektet kan utelämnas när det förstås av sammanhanget; meningen säger inte uttryckligen “jag”.'],
    ['日本語を勉強します。', 'Jag studerar japanska.', 'Vad studeras?', '日本語 betyder japanska språket; 勉強します betyder studerar.'],
  ])),
  lesson('n5-verb-forms', '文法 · Grammatik', 'N5 · ungefärlig nivå', 'Verb: dåtid och negation', 'Verbklass påverkar böjningen. Alla verb som slutar på る är inte samma klass.', 'Skilja mellan artiga och vardagliga verbformer.', cards('verbs', 'n5-verb-forms', [
    ['飲む → ?', 'のんで', 'Skriv te-formen med kana eller romaji.', 'Godan-verb som slutar på む får んで i te-form.', ['nonde']],
    ['行く → ?', 'いかない', 'Skriv nai-formen med kana eller romaji.', '行く är oregelbundet i te/ta-form men följer nai-mönstret: いかない.', ['ikanai']],
    ['書く → ?', 'かいた', 'Skriv ta-formen med kana eller romaji.', 'Godan-verb på く får いた i ta-form; 行く är ett särskilt undantag.', ['kaita']],
    ['食べる → 食べない', 'äter inte', 'Vad betyder den vardagliga nai-formen?', 'Ichidan: ta bort る och lägg till ない.'],
    ['飲む → 飲まない', 'dricker inte', 'Vad betyder formen?', 'Godan: う-ljudet växlar till motsvarande あ-ljud; む blir ま.'],
    ['行く → 行った', 'gick / åkte', 'Vilken ta-form är korrekt?', '行く är ett särskilt undantag i te/ta-form: 行って / 行った.'],
    ['食べました', 'åt', 'Vad är detta för stil och tid?', 'ました är artig dåtid; lär dig formen tillsammans med hela verbet.'],
  ])),
]

export const allLearningCards = lessons.flatMap((entry) => entry.cards)
export const lessonById = (id: string) => lessons.find((entry) => entry.id === id)
export const unitNames = [...new Set(lessons.map((entry) => entry.unit))]

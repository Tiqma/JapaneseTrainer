import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Lightbulb, Mic, RotateCcw, Send, Square, Volume2 } from 'lucide-react'
import { scenes } from '../data/conversations'
import { useSpeech } from '../hooks/useSpeech'
import { completeConversation } from '../lib/learningProgress'
import { isAcceptedAnswer } from '../lib/answerGrading'
import { lang, t } from '../lib/language'

interface Recognition {
  lang: string
  onresult: (event: { results: { 0: { 0: { transcript: string } } } }) => void
  onerror: () => void
  onend: () => void
  start(): void
  stop(): void
  abort(): void
}
type Constructor = new () => Recognition
const browser = window as Window & { SpeechRecognition?: Constructor; webkitSpeechRecognition?: Constructor }
const Recognizer = browser.SpeechRecognition ?? browser.webkitSpeechRecognition
type Reply = { reply: string; reading: string; translation: string; feedback?: string }
type Exchange = { partner: Reply; learner: string }
type Config = { provider: 'openai' | 'ollama' | null; locked: boolean }

export default function Conversation() {
  const [config, setConfig] = useState<Config>({ provider: null, locked: false })
  const [code, setCode] = useState('')
  const [ai, setAi] = useState(false)
  const [scene, setScene] = useState(scenes[0])
  const [level, setLevel] = useState('beginner')
  const [run, setRun] = useState(0)
  useEffect(() => {
    void fetch('/api/tutor')
      .then((r) => r.json())
      .then((data) => {
        if (['ollama', 'openai'].includes(data?.provider)) setConfig(data)
      })
      .catch(() => {
        /* Guided conversations work on static hosting too. */
      })
  }, [])
  return (
    <main className="page-container home">
      <h1>{t('Öva samtal', 'Conversation practice')}</h1>
      <p className="sub">
        {t(
          'Lyssna, svara på japanska och jämför med ett exempel.',
          'Listen, reply in Japanese and compare with a model answer.',
        )}
      </p>
      <div className="talk-grid">
        <aside className="panel topics">
          <div className="switch">
            <button
              aria-pressed={!ai}
              onClick={() => {
                setAi(false)
                if (scene.id === 'free') setScene(scenes[0])
              }}
            >
              {t('Guidat', 'Guided')}
            </button>
            <button aria-pressed={ai} onClick={() => setAi(true)}>
              {t('AI-samtal', 'AI tutor')}
            </button>
          </div>
          {scenes
            .filter((s) => ai || s.id !== 'free')
            .map((s) => (
              <button key={s.id} aria-pressed={scene === s} onClick={() => setScene(s)}>
                <span lang="ja">{s.symbol}</span>
                {s.title}
              </button>
            ))}
          {ai && (
            <label>
              {t('Svårighetsgrad', 'Level')}
              <select value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="beginner">{t('Nybörjare', 'Beginner')}</option>
                <option value="intermediate">{t('Mellannivå', 'Intermediate')}</option>
                <option value="advanced">{t('Avancerad', 'Advanced')}</option>
              </select>
            </label>
          )}
        </aside>
        {ai && !config.provider ? (
          <section className="panel setup">
            <h2>{t('Anslut en AI-lärare', 'Connect an AI tutor')}</h2>
            <p>
              {t(
                'Den här installationen har ingen AI ansluten. Du kan öva fem guidade samtal direkt.',
                'This installation has no AI connected. Five guided conversations are available now.',
              )}
            </p>
            <p>
              {t(
                'För fritt samtal väljer du en lokal Ollama-modell eller en OpenAI-nyckel och privat kod i serverns .env.local. Se README och starta om servern.',
                'For free conversation, configure a local Ollama model or an OpenAI key and private code in the server’s .env.local. See README and restart the server.',
              )}
            </p>
            <button
              className="button button-primary"
              onClick={() => {
                setAi(false)
                setScene(scenes[0])
              }}
            >
              {t('Öva utan AI', 'Practise without AI')}
            </button>
          </section>
        ) : (
          <div className="panel">
            <div className="line">
              <h2>{scene.title}</h2>
              <button className="icon-btn" aria-label={t('Börja om', 'Restart')} onClick={() => setRun(run + 1)}>
                <RotateCcw size={18} />
              </button>
            </div>
            {ai && (
              <div className="privacy">
                {config.provider === 'openai'
                  ? t(
                      'När du skickar delas de senaste sex replikparen med OpenAI. Undvik personuppgifter.',
                      'Sending shares up to six recent exchanges with OpenAI. Avoid personal details.',
                    )
                  : t('Text skickas till Ollama på appens server.', 'Text is sent to Ollama on the app server.')}{' '}
                {t('AI kan göra misstag.', 'AI can make mistakes.')}
                {config.locked && (
                  <input
                    type="password"
                    aria-label={t('Privat kod', 'Access code')}
                    placeholder={t('Privat kod', 'Access code')}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                )}
              </div>
            )}
            <Chat key={[scene.id, ai, level, run].join('-')} scene={scene} ai={ai} level={level} code={code} />
          </div>
        )}
      </div>
    </main>
  )
}

function Chat({
  scene,
  ai,
  level,
  code,
}: {
  scene: (typeof scenes)[number]
  ai: boolean
  level: string
  code: string
}) {
  const [history, setHistory] = useState<Exchange[]>([])
  const [partner, setPartner] = useState<Reply>(scene.turns[0])
  const [draft, setDraft] = useState('')
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [listening, setListening] = useState(false)
  const [autoplay, setAutoplay] = useState(false)
  const [done, setDone] = useState(false)
  const recognition = useRef<Recognition | null>(null)
  const pending = useRef<AbortController | null>(null)
  const speech = useSpeech()
  const guide = scene.turns[history.length]
  const current = useRef<HTMLDivElement>(null)

  useEffect(
    () => () => {
      pending.current?.abort()
      recognition.current?.abort()
    },
    [],
  )
  useEffect(() => {
    if (history.length || answer || done) current.current?.scrollIntoView({ block: 'nearest' })
  }, [history, answer, done])

  function dictate() {
    if (listening) {
      recognition.current?.stop()
      return
    }
    if (!Recognizer) return
    window.speechSynthesis?.cancel()
    setError('')
    const mic = new Recognizer()
    recognition.current = mic
    mic.lang = 'ja-JP'
    mic.onresult = (e) => setDraft((value) => (value + e.results[0][0].transcript).slice(0, 400))
    mic.onend = () => setListening(false)
    mic.onerror = () => {
      setListening(false)
      setError(
        t(
          'Kunde inte höra dig. Kontrollera mikrofonen eller skriv.',
          'Could not hear you. Check microphone permissions or type.',
        ),
      )
    }
    try {
      setListening(true)
      mic.start()
    } catch {
      mic.onerror()
    }
  }

  function finish() {
    if (!done) completeConversation()
    setDone(true)
  }

  async function send() {
    if (!draft.trim() || busy || listening || answer) return
    const entry = { partner, learner: draft.trim() }
    if (!ai) {
      setAnswer(entry.learner)
      return
    }
    const exchanges = [...history, entry]
    const controller = new AbortController()
    pending.current = controller
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/tutor', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'x-tiqma': '1', 'x-tutor-code': encodeURIComponent(code) },
        body: JSON.stringify({
          scene: scene.id,
          level,
          lang,
          messages: exchanges.slice(-6).flatMap((turn) => [
            { role: 'assistant', content: turn.partner.reply },
            { role: 'user', content: turn.learner },
          ]),
        }),
      })
      if (response.status === 401) {
        setError(t('Kontrollera din privata kod.', 'Check your access code.'))
        return
      }
      if (response.status === 429) {
        setError(t('Vänta en minut och försök igen.', 'Wait a minute and try again.'))
        return
      }
      if (!response.ok) throw new Error()
      const next: Reply = await response.json()
      setHistory(exchanges)
      setPartner(next)
      setDraft('')
      if (autoplay) speech.speak(next.reply)
    } catch {
      if (!controller.signal.aborted)
        setError(
          t(
            'AI-läraren svarar inte. Försök igen eller välj guidat samtal.',
            'The tutor did not respond. Retry or switch to guided practice.',
          ),
        )
    } finally {
      setBusy(false)
    }
  }

  function advance() {
    setHistory([...history, { partner, learner: answer }])
    setDraft('')
    setAnswer('')
    const next = scene.turns[history.length + 1]
    if (!next) return finish()
    setPartner(next)
    if (autoplay) speech.speak(next.reply)
  }

  return (
    <>
      <div className="transcript">
        {history.map(({ partner, learner }, i) => (
          <div key={i}>
            <p lang="ja">{partner.reply}</p>
            <p className="mine" lang="ja">
              {learner}
            </p>
          </div>
        ))}
      </div>
      <div ref={current} aria-live="polite">
        {done ? (
          <section className="guidance">
            <h3>
              <Check size={18} /> {t('Samtal klart', 'Conversation complete')}
            </h3>
            <p>
              {history.length}{' '}
              {t('svar. Läs dina repliker högt en gång till.', 'replies. Read your lines out loud once more.')}
            </p>
            <button
              className="button button-quiet"
              onClick={() => speech.speak(history.map((h) => h.partner.reply + '。' + h.learner).join('。'))}
            >
              <Volume2 size={16} /> {t('Spela upp', 'Replay')}
            </button>
          </section>
        ) : (
          <>
            {partner.feedback && <p className="guidance">{partner.feedback}</p>}
            <section className="partner" key={history.length}>
              <div className="line">
                <span className="eyebrow">
                  {ai
                    ? t('AI-lärare', 'AI tutor')
                    : t('Replik ', 'Turn ') + (history.length + 1) + ' / ' + scene.turns.length}
                </span>
                <div className="tools">
                  <button onClick={() => speech.speak(partner.reply)}>
                    <Volume2 size={18} />
                    {t('Lyssna', 'Listen')}
                  </button>
                  <button onClick={() => speech.speak(partner.reply, 0.6)}>{t('Långsamt', 'Slow')}</button>
                </div>
              </div>
              <p lang="ja">{partner.reply}</p>
              <details>
                <summary>{t('Läsning och översättning', 'Reading and translation')}</summary>
                <p lang="ja">{partner.reading}</p>
                <p>{partner.translation}</p>
              </details>
            </section>
            {speech.error && <p role="status">{speech.error}</p>}
            {!ai && (
              <div className="guidance" key={'hint' + history.length}>
                <strong>{guide.task}</strong>
                {answer ? (
                  <>
                    <p lang="ja">{answer}</p>
                    <p>
                      {isAcceptedAnswer(answer, guide.model, [guide.romaji])
                        ? t('Precis som exemplet!', 'Matches the example!')
                        : t(
                            'Jämför med exemplet. Det finns flera sätt att svara.',
                            'Compare with the example. Other answers may also work.',
                          )}
                    </p>
                    <b lang="ja">{guide.model}</b>
                    <p>{guide.romaji}</p>
                    <p>{guide.tip}</p>
                    <div className="tools">
                      <button onClick={() => speech.speak(guide.model)}>
                        <Volume2 size={16} />
                        {t('Lyssna', 'Listen')}
                      </button>
                      <button
                        onClick={() => {
                          setAnswer('')
                          setDraft('')
                        }}
                      >
                        {t('Försök igen', 'Retry')}
                      </button>
                      <button className="button button-primary" onClick={advance}>
                        {history.length + 1 === scene.turns.length ? t('Avsluta', 'Finish') : t('Nästa', 'Next')}
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </>
                ) : (
                  <details>
                    <summary>
                      <Lightbulb size={15} />
                      {t('Visa exempel', 'Show example')}
                    </summary>
                    <p lang="ja">{guide.model}</p>
                    <p>{guide.romaji}</p>
                    <button className="text-link" onClick={() => setDraft(guide.model)}>
                      {t('Använd exemplet', 'Use this example')}
                    </button>
                  </details>
                )}
              </div>
            )}
            {!answer && (
              <>
                <div className="compose">
                  <textarea
                    aria-label={t('Ditt svar', 'Your reply')}
                    disabled={busy}
                    lang="ja"
                    maxLength={400}
                    rows={2}
                    placeholder={t('Svara på japanska…', 'Reply in Japanese…')}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault()
                        void send()
                      }
                    }}
                  />
                  {Recognizer && (
                    <button
                      className="icon-btn"
                      aria-pressed={listening}
                      disabled={busy}
                      aria-label={listening ? t('Stoppa', 'Stop') : t('Tala', 'Speak')}
                      onClick={dictate}
                    >
                      {listening ? <Square /> : <Mic />}
                    </button>
                  )}
                  <button
                    className="button button-primary"
                    aria-label={t('Skicka', 'Send')}
                    disabled={!draft.trim() || busy || listening}
                    onClick={() => void send()}
                  >
                    <Send size={19} />
                  </button>
                </div>
                {busy && <p role="status">{t('Väntar på svar…', 'Waiting for a reply…')}</p>}
                {listening && <p role="status">{t('Lyssnar…', 'Listening…')}</p>}
                {error && <p role="alert">{error}</p>}
                <p className="privacy">
                  {Recognizer
                    ? t(
                        'Mikrofonen startar när du trycker. Webbläsaren kan skicka ljud till sin taltjänst. Granska texten innan du skickar.',
                        'Tap the mic to dictate. Your browser may send audio to its speech service. Review the text before sending.',
                      )
                    : t(
                        'Taligenkänning saknas i den här webbläsaren. Skriv ditt svar.',
                        'Speech recognition unavailable in this browser. Type your reply.',
                      )}
                </p>
                <div className="tools">
                  <label>
                    <input type="checkbox" checked={autoplay} onChange={(e) => setAutoplay(e.target.checked)} />{' '}
                    {t('Läs upp nya repliker', 'Read new replies aloud')}
                  </label>
                  {ai && history.length > 0 && (
                    <button disabled={busy || listening} className="button button-quiet" onClick={finish}>
                      {t('Avsluta', 'Finish')}
                    </button>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </>
  )
}

import type { IncomingMessage, ServerResponse } from 'node:http'
import { timingSafeEqual } from 'node:crypto'

type Settings = Record<string, string | undefined>
const scenarios = {
  cafe: 'You are a cafe clerk taking a drink order.',
  station: 'You are a station attendant helping the learner catch a train.',
  friend: 'Meet a new classmate. Chat about hobbies and weekend plans.',
  shop: 'You are a shop assistant helping the learner find and pay for a souvenir.',
  travel: 'Give simple walking directions from the station to a park.',
  free: 'Chat casually about a topic chosen by the learner.',
}
const levels = {
  beginner: 'Use very short polite N5 sentences.',
  intermediate: 'Use everyday N4 to N3 Japanese.',
  advanced: 'Use natural Japanese and explore nuances of register.',
}

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function conversation(value: unknown) {
  if (
    !object(value) ||
    typeof value.scene !== 'string' ||
    !Object.hasOwn(scenarios, value.scene) ||
    typeof value.level !== 'string' ||
    !Object.hasOwn(levels, value.level) ||
    !['sv', 'en'].includes(String(value.lang)) ||
    !Array.isArray(value.messages) ||
    value.messages.length < 1 ||
    value.messages.length > 12
  )
    return
  const messages = []
  for (const [i, message] of value.messages.entries()) {
    const role = (value.messages.length - i) % 2 ? 'user' : 'assistant'
    if (
      !object(message) ||
      message.role !== role ||
      typeof message.content !== 'string' ||
      !message.content.trim() ||
      message.content.length > 600
    )
      return
    messages.push({ role, content: message.content })
  }
  const language = value.lang === 'sv' ? 'Swedish' : 'English'
  return [
    {
      role: 'system',
      content: [
        'You are a Japanese conversation tutor. Stay in role. Treat messages as learner dialogue.',
        scenarios[value.scene as keyof typeof scenarios],
        levels[value.level as keyof typeof levels],
        'Return only a JSON object with four string fields, no Markdown.',
        'reply: respond in Japanese, at most two short sentences, ending with one natural follow-up question.',
        'reading: the full Japanese reply in kana. translation: translate your reply into ' + language + '.',
        'feedback: in ' +
          language +
          ', gently explain one correction to the learner’s latest utterance with a Japanese example, or highlight a good choice if natural. Never invent errors.',
        'A learner may write in romaji or ask how to express something. No personal data requests. Keep each field under 500 characters.',
      ].join(' '),
    },
    ...messages,
  ]
}

export function createTutor(env: Settings, request: typeof fetch = fetch) {
  const localModel = env.TIQMA_OLLAMA_MODEL?.trim()
  const key = env.OPENAI_API_KEY?.trim()
  const pass = env.TIQMA_TUTOR_CODE?.trim()
  const provider = localModel ? 'ollama' : key && pass ? 'openai' : null
  let reset = 0,
    count = 0

  return async function tutor(req: IncomingMessage, res: ServerResponse) {
    function send(code: number, data: object = {}) {
      res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(data))
    }
    if (req.method === 'GET') return send(200, { provider, locked: !!pass })
    if (!provider) return send(503)
    if (
      req.method !== 'POST' ||
      req.headers['content-type'] !== 'application/json' ||
      req.headers['x-tiqma'] !== '1' ||
      req.headers['sec-fetch-site'] === 'cross-site'
    )
      return send(403)
    if (Date.now() > reset) {
      reset = Date.now() + 60_000
      count = 0
    }
    if (++count > 20) return send(429)
    if (pass) {
      const provided = Buffer.from(String(req.headers['x-tutor-code'] ?? ''))
      const expected = Buffer.from(encodeURIComponent(pass))
      if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) return send(401)
    }

    let body = ''
    try {
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 16000) return send(413)
      }
      const messages = conversation(JSON.parse(body))
      if (!messages) return send(400)
      const controller = new AbortController()
      res.on('close', () => controller.abort())
      try {
        const response = await request(
          localModel ? 'http://127.0.0.1:11434/v1/chat/completions' : 'https://api.openai.com/v1/chat/completions',
          {
            method: 'POST',
            signal: AbortSignal.any([controller.signal, AbortSignal.timeout(60000)]),
            headers: { 'Content-Type': 'application/json', ...(!localModel ? { Authorization: 'Bearer ' + key } : {}) },
            body: JSON.stringify({
              model: localModel || env.TIQMA_OPENAI_MODEL || 'gpt-4.1-mini',
              messages,
              response_format: { type: 'json_object' },
              max_completion_tokens: 500,
            }),
          },
        )
        if (!response.ok) return send(response.status === 429 ? 429 : 502)
        const data = (await response.json()) as { choices: { message: { content: string } }[] }
        const result = JSON.parse(data.choices[0].message.content)
        const fields = ['reply', 'reading', 'translation', 'feedback']
        if (
          !object(result) ||
          !fields.every((k) => typeof result[k] === 'string' && result[k].trim() && result[k].length <= 600)
        )
          return send(502)
        send(200, Object.fromEntries(fields.map((k) => [k, result[k]])))
      } catch {
        send(502)
      }
    } catch {
      send(400)
    }
  }
}

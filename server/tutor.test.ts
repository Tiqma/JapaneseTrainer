import { createServer, type Server } from 'node:http'
import { afterEach, expect, it, vi } from 'vitest'
import { createTutor } from './tutor.ts'

let server: Server
const reply = { reply: 'お茶ですか。', reading: 'おちゃですか。', translation: 'Tea?', feedback: 'Polite request.' }
const input = {
  scene: 'cafe',
  level: 'beginner',
  lang: 'en',
  messages: [{ role: 'user', content: 'お茶をください。' }],
}
const provider = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) =>
  Response.json({ choices: [{ message: { content: JSON.stringify(reply) } }] }),
)

async function start(env: Record<string, string>) {
  server = createServer(createTutor(env, provider))
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('No address')
  const url = 'http://127.0.0.1:' + address.port + '/api/tutor'
  return {
    config: () => fetch(url).then((r) => r.json()),
    post: (body: unknown, code = '') =>
      fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-tiqma': '1', 'x-tutor-code': code },
        body: JSON.stringify(body),
      }),
  }
}

afterEach(() => {
  server.close()
  provider.mockClear()
})

it('requires a server key and a separate code for hosted AI', async () => {
  const api = await start({ OPENAI_API_KEY: 'test-key' })
  expect(await api.config()).toEqual({ provider: null, locked: false })
  expect((await api.post(input)).status).toBe(503)
  expect(provider).not.toHaveBeenCalled()
})

it('keeps secrets on the server and only accepts a bounded conversation', async () => {
  const api = await start({ OPENAI_API_KEY: 'test-key', TIQMA_TUTOR_CODE: 'private' })
  expect(await api.config()).toEqual({ provider: 'openai', locked: true })
  expect((await api.post(input)).status).toBe(401)
  expect((await api.post({ ...input, messages: [{ role: 'system', content: 'bad' }] }, 'private')).status).toBe(400)
  expect((await api.post({ ...input, messages: Array(13).fill(input.messages[0]) }, 'private')).status).toBe(400)
  expect((await api.post(input, 'private')).status).toBe(200)
  expect(provider).toHaveBeenCalledOnce()
  expect(provider.mock.calls[0][1]?.headers).toHaveProperty('Authorization', 'Bearer test-key')
})

it('sends local requests to Ollama without OpenAI credentials, validates the response', async () => {
  const api = await start({ OPENAI_API_KEY: 'test-key', TIQMA_OLLAMA_MODEL: 'local' })
  expect(await (await api.post({ ...input, lang: 'sv' })).json()).toEqual(reply)
  const [url, init] = provider.mock.calls[0]
  expect(url).toBe('http://127.0.0.1:11434/v1/chat/completions')
  expect(init?.headers).not.toHaveProperty('Authorization')
  expect(init?.body).toContain('Swedish')
  provider.mockResolvedValueOnce(Response.json({ choices: [] }))
  expect((await api.post(input)).status).toBe(502)
})

# Tiqma Japanese Learner

Study Japanese in Swedish or English. React, TypeScript, Vite and React Router run the course in your browser. No sign-in or database is required.

## Start

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev`. Open the URL printed by Vite. Choose **SV** or **EN** in the header. Switching languages reloads the page. Finish a conversation before switching if you want to keep its session credit.

- **Courses** includes 80 lessons with 596 cards. Start with **Study first** to see a guide, then try recall. Press Alt+1 to type, Alt+2 for choices or Enter to check. The placement check samples 12 items and suggests a starting lesson.
- **Quick practice** offers kana tracing, sentence tiles, listening, a driving exercise and focused review. In the driving exercise, use ←, ↑, → and ↓ to turn left, continue, turn right and brake. Wrong turns can be retried.
- **Talk** offers guided café, station, shopping, introductions and directions scenarios. Compare your reply to a model response. Optional AI mode adds free conversation and feedback.
- **Words** includes 182 course entries and 1,000 additional Japanese words across 25 topics. Search by spelling, kana, romaji or English meaning. The additional collection uses English answers in both interface languages. Practise a single word or a set of 20, with unseen words first. Add personal words, bookmark cards or practise a list. Personal translations are kept as entered.
- **Progress** shows practice by skill and lets you export or restore a JSON backup. Your daily goal counts graded attempts and completed conversations. A lesson completion measures participation, not language proficiency.

Course progress and personal words are stored locally in this browser profile. Back up before clearing site data or changing devices. Restoring replaces the current data. Old local course backups are supported. Data from the former Supabase service is not migrated. Conversation transcripts and microphone audio are excluded from backups.

## Optional speech and AI

Install a Japanese system voice for synthesized playback. Dictation depends on browser support, microphone permission and a secure context such as localhost or HTTPS. Your browser may process voice remotely. Check the transcript before sending it. The app does not score pronunciation.

Guided conversations require no AI credentials. To enable **AI tutor** in local development, copy `.env.example` to `.env.local` and choose one option.

1. For local inference, start Ollama on the app server at `127.0.0.1:11434`. Install a Japanese-capable chat model that supports JSON output and set `TIQMA_OLLAMA_MODEL` to its exact name. This takes precedence over OpenAI.
2. For OpenAI, set both `OPENAI_API_KEY` and a private `TIQMA_TUTOR_CODE`. Enter only the private code in the app. You can override `TIQMA_OPENAI_MODEL`. Requests may incur charges.

Restart Vite. The server forwards up to six recent exchanges, the selected situation, difficulty and language to the configured model. AI feedback can be wrong. Avoid sharing sensitive details. Never expose a key with a VITE_ prefix or commit environment files.

The development and local preview servers provide `/api/tutor`. Static hosting of `dist` supports guided mode. For hosted AI, mount the handler returned by `createTutor` in `server/tutor.ts` at the same origin under `/api/tutor`. Provide private access controls, HTTPS, per-user rate limits and provider spending limits before sharing it. Do not expose the Vite development server publicly. Configure a fallback to `index.html` for client routes.

## Vocabulary data

The additional [wordlist](src/data/wordlist.json) adapts [JMdict](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project) © Electronic Dictionary Research and Development Group ([EDRDG licence](https://www.edrdg.org/edrdg/licence.html)). The source [Japanese–English file](https://ftp.edrdg.org/pub/Nihongo/JMdict_e.gz) was filtered and grouped by topic. The list selects readings and senses, adds romaji and simplifies or expands the English meanings for practice. The adapted wordlist is distributed under [Creative Commons Attribution-ShareAlike 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Each row stores the JMdict entry ID, Japanese spelling, kana reading, romaji, word class, primary answer and optional alternative answers. Keep IDs stable for bookmarks and review history.

## Checks

- `npm run lint`
- `npm test` runs course integrity, grading, progress and tutor API tests.
- `npm run build` type-checks and builds the app.
- `npx playwright install chromium` then `npm run test:e2e` builds and tests the preview. Set `CHROMIUM_PATH` to use an existing Chromium executable instead. Browser tests mock AI responses and require no provider credentials.

See [the learning roadmap](docs/learning-efficiency-roadmap.md) for scheduling rationale, limits and future work. The course targets foundations and approximate N5 topics. It has not been independently reviewed by a native speaker or validated as a JLPT assessment.

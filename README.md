# Kotoba — Japanese learning course

A local-first Japanese-learning app built with React, TypeScript, Vite and React Router. The current starter course introduces kana, reading, everyday vocabulary, foundational grammar and verbs. Lessons default to typed recall, with answer choices available at any time (`Alt+2` for choices, `Alt+1` to return to typing), answer feedback, optional browser speech, and a spaced review queue.

## Run locally

- `npm install`
- `npm run dev`
- `npm run lint`
- `npm test`
- `npm run build`

Core lessons and progress work without an account. Progress is stored in this browser profile; the dashboard offers a manual JSON backup/restore, but there is no automatic cross-device sync yet. Supabase is optional and is only needed for the older personal-word-list features.

## Course design and next steps

See [docs/learning-efficiency-roadmap.md](docs/learning-efficiency-roadmap.md) for the rationale behind retrieval practice and spaced review, curriculum gaps, content-quality requirements, accessibility/test priorities, research references and the staged plan for expanding beyond the starter course.

JLPT labels in the app are approximate content signposts, not official level certifications or measures of speaking/writing ability.

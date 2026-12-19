# Japanese course: learning-efficiency plan

## What the product should optimize for

The goal is useful Japanese ability, not a high score inside the app. A strong course needs to help a learner retrieve words and patterns later, understand Japanese in context, and eventually produce language without answer choices. JLPT is one useful exam-oriented lens, but it is not a complete definition of communication ability.

## Why the current learning loop is designed this way

1. **Retrieve before revealing.** A learner first commits to an answer, then sees whether it is right and a short explanation. Recognition choices are a gentle entry point; typed recall is available, and review defaults to typing. This is more useful than repeatedly rereading an answer list.
2. **Return to material over time.** Each card has its own local review history. A correct answer schedules the next encounter at 1, 3, 7, 14, 30, then 60 days; a miss returns after 10 minutes. This deliberately simple schedule is a starting heuristic, not a claim that the app implements FSRS or a clinically validated memory model. It should be evaluated and tuned against learner outcomes.
3. **Keep sessions small and objective-led.** The current lessons state one objective and take roughly 3–10 minutes. Short batches lower the start-up cost; the learner can leave between sessions without losing card history.
4. **Mix recognition with production.** Choice mode supports early confidence and quick kana drills. Typed mode removes the cue of visible alternatives. The review queue uses typed recall by default.
5. **Interleave skill types over a course, not within every first exposure.** A new sound row is introduced in a small group; later words, reading and review should mix old and new material. Randomly mixing unfamiliar characters too early makes diagnosis harder.
6. **Use Japanese examples and contextual readings.** Kanji are introduced in words, because a kanji can have multiple readings and a reading should not be taught as a universal property of a character.
7. **Offer speech as a cue, not as ground-truth audio.** The lesson player can use the browser's Japanese speech synthesis for optional audio-first practice. Voices and pronunciation quality vary by device; native-speaker recordings are needed before this can be presented as reliable listening material.
8. **Give corrective feedback, not just a red/green score.** The learner sees the target and a concise rule or usage note. Incorrect cards are scheduled again soon instead of being forgotten at the end of a quiz.

These choices are consistent with broad learning-science reviews that rate practice testing and distributed practice highly, while emphasizing that a technique's effect depends on material and implementation. They are principles, not a promise of a particular learning rate.

## What is implemented now

- A sequenced, local-first starter course with **80 lessons and 596 cards** across hiragana, katakana, reading, vocabulary, verbs and foundational grammar.
- Typed recall is the default. Learners can switch to answer choices without losing their current response, then return to writing. `Alt+1` selects typing and `Alt+2` selects choices.
- Japanese speech synthesis, optional browser dictation and guided conversations. Free conversation uses a separately configured AI provider. The model can generate inaccurate feedback.
- Bilingual content, word tiles, kana tracing, interactive body vocabulary, steering practice, short dialogues and contextual readings.
- Local personal words, bookmarks, mistake practice, daily activity goals and skill-level accuracy. Early correct retries preserve the original review date.
- Per-card attempts, accuracy, streak, due date and per-lesson completion saved in versioned local storage.
- Standard lessons resume at the last card, including recorded first attempts. Progress can be exported and restored as a validated JSON backup.
- A due-review batch of up to 20 cards, review-first typed mode, course progress, skill coverage and a daily study streak.
- A 12-question placement snapshot covering multiple content areas. It recommends a lesson to try; it is not represented as a JLPT diagnosis.
- Course copy that identifies JLPT bands as approximate and distinguishes the current material from planned levels.

Local data currently lives only in this browser profile. Clearing site data, using another browser/device, or a storage restriction can remove or isolate progress unless the learner has exported a backup. There is no automatic account sync, adaptive FSRS scheduler, or course analytics yet.

## Curriculum roadmap

### Foundation / pre-N5

- Finish both kana systems: all standard rows, voiced/semi-voiced sounds, contracted sounds, small っ, long vowels, ん, punctuation and common loanword combinations.
- Practice *reading whole words* early, not only isolated character-to-romaji matching. Fade romaji as accuracy improves, but retain an accessible support mode.
- Teach mora and sound length explicitly. Include minimal contrasts such as おばさん / おばあさん and きて / きって after native review.
- Learn handwriting/stroke order as an optional motor skill; it should not block reading progression.

### N5-oriented starter

- Build a coherent sequence for sentence structure, particles, です/ます, demonstratives, questions, negation, past, adjectives, existence, location, time, counters, requests, permissions and common verb forms.
- Pair each grammar point with multiple natural examples, a contrastive example, and a short sentence-reading task. Distinguish the form from the larger construction (for example, te-form itself is not the progressive; ている is a pattern).
- Introduce useful kanji through high-frequency words and context, with readings attached to vocabulary rather than a single character-to-reading rule.
- Add graded dialogues and short readings with comprehension questions, gradually reducing furigana and translations.
- Add audio recorded by fluent/native speakers, speaker variation, and listening comprehension with answer transcripts available after the attempt.

### N4 through N1

- Extend grammar and vocabulary only after prerequisites and review queues are in place. Use short connected texts, register/nuance contrasts, authentic-style listening and increasingly open production.
- Treat JLPT as an approximate content track. Maintain separate, visible goals for reading, listening, conversation, pronunciation and writing; a lesson-completion percentage is not a proficiency claim.
- Add proficiency-aligned diagnostics only after content has enough well-reviewed questions per skill. Report confidence/coverage and gaps rather than a definitive level from a tiny quiz.

### Communication and production (parallel track)

- Extend the sentence tiles with hints that fade, more translations in both directions and varied guided response prompts.
- Record-and-compare pronunciation using consent-based microphone access; do not score speech automatically until it can be validated for accent fairness and privacy.
- Role-play tasks with several acceptable responses, context/register labels and a model answer after submission.
- Writing practice that distinguishes kana fluency, kanji choice and natural phrasing; offer handwriting and keyboard input as separate modes.

## Highest-priority product work

1. **Native-speaker content review.** Review every Japanese sentence, reading, translation, politeness/register label, distractor, romanization and exception. Add a content-review status and provenance for each lesson. This is a prerequisite to expanding the corpus quickly.
2. **Assessment quality.** The placement check is only a starting snapshot. Build item banks with multiple equivalent questions, skill subscores, difficulty calibration and uncertainty bands. Avoid declaring JLPT levels from ten items.
3. **Spaced-repetition evaluation.** Log answer history locally, provide an export/backup path, measure recall at review time, and compare schedule choices. Keep scheduling logic versioned so later changes do not silently corrupt existing due dates.
4. **Learning analytics without surveillance.** Useful measures: delayed recall by skill, lesson completion, review backlog, voluntary return, and learner confidence. Avoid optimizing raw streaks, taps, or time-on-page as if they were learning.
5. **Tests and accessibility.** Unit tests now cover grading aliases/macrons, malformed/imported progress, lesson resume, and spaced-review timing. Extend route and assessment coverage and test keyboard-only use, screen-reader announcements, reduced motion, narrow screens and Japanese input methods/IME composition.
6. **Sync only after data model stability.** Keep the course account-free and make portable backups easy to verify. Never make core lessons depend on an account or expose service-role credentials.
7. **Content coverage.** The current starter is useful but narrow: vocabulary is tiny, grammar is introductory, and remaining gaps include native audio, longer graded dialogues, kanji handwriting and N4–N1 coverage. The dashboard should keep calling these planned until they exist.

## References

- Dunlosky, J. et al. (2013). “Improving Students' Learning With Effective Learning Techniques.” *Psychological Science in the Public Interest*, 14(1), 4–58. https://doi.org/10.1111/j.1539-6053.2012.00187.x — review of learning techniques, including practice testing and distributed practice.
- Cepeda, N. J. et al. (2006). “Distributed practice in verbal recall tasks: A review and quantitative synthesis.” *Psychological Bulletin*, 132(3), 354–380. https://doi.org/10.1037/0033-2909.132.3.354 — quantitative review of spacing effects; the best interval depends on the desired retention period and task.
- The Japan Foundation / Japan Educational Exchanges and Services, JLPT official site: https://www.jlpt.jp/e/ — use the current official test descriptions when mapping course objectives to JLPT. A JLPT label should not be presented as a direct speaking or writing assessment.

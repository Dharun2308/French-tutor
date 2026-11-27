# French Tutor — handoff for the next agent (Codex)

## Latest update — 2026-11-26: Podcasts and lesson audio live on the external SSD

- Owner asked to free the internal disk: `audio/` (Language Transfer, 381 MB) and
  `podcasts/` (episodes, transcripts, positions, 531 MB) now live at
  `/mnt/media/app-data/french-tutor/{audio,podcasts}` (SanDisk exFAT SSD, UUID 4629-4678).
  The checkout keeps symlinks at `audio` and `podcasts`, so every path and URL is unchanged.
  App, `local.db`, `node_modules`, `.env.local`, uploads and caches stay internal.
- Guard (`src/lib/external-storage.ts`): a symlinked media folder must contain
  `.french-tutor-storage`. Without it (SSD unplugged, empty mountpoint) the podcast APIs
  return 503 "Podcast storage is offline: the external SSD isn't mounted.", lesson audio
  returns 503, and no write (feed cache, position, download, Whisper) happens, so nothing
  lands on the root disk's mountpoint. Plain folders (fresh checkout, test copies) need no marker.
- exFAT: no symlinks, owners or modes inside (files 0664 via mount options); names are
  digits/letters only and temp names stay unique, so renames work. Copy with
  `rsync -rt --modify-window=1`, not `-a`.
- Passed: 112 tests, lint, TypeScript; isolated build on :18198 with an SSD fixture
  (range bytes identical, browser play/seek/resume for podcast + lesson, new
  position/feed files written, missing-SSD cases return 503 with zero files created);
  live switch checksummed 71 files both sides, `diff -r` identical, 12 live checks 200.
- Rollback: stop the service, `rm audio podcasts` (the links), `rsync -rt` both folders
  back from the SSD, start. Backup of the DB and previous `.next`:
  `~/.cache/french-tutor-ssd-20261126/before/`.

## 2026-10-29: Podcasts from pasted links, English shows in French

- Owner wants French subtitles for any podcast he'd play on Spotify, English ones
  included, but fully inside the tutor. Paste a Spotify / Apple Podcasts / RSS link on
  `/podcasts` → the show's public feed is found (Spotify embed page + Apple directory,
  no accounts) → preview → the show is added (`podcasts/shows.json`) and the episode
  opens. English shows are transcribed in English and every line is translated into
  French automatically (French large, English small underneath). Spotify-only shows
  can't be done (no public audio). Video is phase 2. Details: docs/podcasts.md.
- Passed: tests, lint, TypeScript, isolated build at :18196 with a copied DB; real
  Spotify (Up First, Joe Rogan) and Apple (RFI Journal en français facile) links;
  phone 390×844 light/dark screenshots. No schema change.

## 2026-10-24: Podcasts tab with Whisper transcripts

- Owner asked for French transcripts while listening to *Little Talk in Slow
  French* (no subtitles on Spotify); audio inside the tab, English toggle off by
  default, lines only (no SRS adding yet). New nav tab **Podcasts** → episode list
  → player with a tappable, auto-following French transcript.
- Audio comes from the show's public RSS; transcription is the server's
  faster-whisper large-v3-turbo on the RTX 3090. English is generated on first EN
  toggle through Codex → Claude. Feed-inserted English ads collapse to a skippable
  row. Details: [docs/podcasts.md](docs/podcasts.md). No schema change.
- Passed: 107 tests, lint, TypeScript, isolated build; three real episodes
  transcribed end to end on a copy (:18195, copied DB); phone 390×844 light/dark
  browser checks of list, progress, playback, line tap/next, Follow, English.

## Ready for review — 2026-10-20: Google reconnect

- Notes and Import now show Google connection state, the last import result/time,
  and **Reconnect Google**. The existing Desktop client uses consent in a new tab
  followed by one pasted loopback address; Web clients are detected automatically
  and use the public HTTPS callback. No new permissions or import are triggered.
- OAuth state is browser/origin bound, single-use and valid for ten minutes, with
  PKCE S256 and exact same-origin POST checks. Account and read-only document
  metadata checks precede atomic 0600 token replacement and a private backup.
  The weekly worker now refreshes in memory to avoid overwriting reconnected tokens.
- See [docs/google-reconnect.md](docs/google-reconnect.md) for configuration,
  shared-token readers, root-cause limits, risks and recovery. Testing-mode expiry
  fits the failure timing; the local journal only proves `RefreshError`.
- Passed: 101 JS tests, 7 sync and 6 editor Python tests, lint, TypeScript and
  production build in the worktree. The built copy ran at loopback :18170 with a
  copied SQLite DB and fake credentials/endpoints; no live consent or token write.
  Browser checks cover paste/reload/retry, blocked popups, Web callback/replay,
  clipboard, same-origin rejection and the forwarded HTTPS host/port.
  All 25 copied table fingerprints stayed unchanged; SQLite integrity passed.
- Screenshots: `/tmp/french-google-reconnect-verification/screenshots/`, phone
  390×844 and tablet 1024×1366, light/dark, connected/reconnect-needed; all inspected.
  Verification scripts/logs and the private DB copy remain in that scratch directory.
  Not deployed, pushed or merged; the orchestrator reviews and deploys per room brief.
- Deployment issue found during final configuration validation: the current
  shared token's recorded scope list contains no grant accepted by Docs
  `documents.get` (neither Docs nor Drive), despite the historical editor setup.
  The flow deliberately preserves those scopes, as instructed, and will not save
  replacement credentials if the read-only document check fails. Adding Docs
  readonly requires owner authorization; no permission was silently added.
  The permitted live status attempt did not confirm a usable Docs connection;
  the real token's inode, size and modification time stayed unchanged.

## Latest correction — 2026-09-19: direct Foundations recall

- The owner reported Claude's fresh version 3 question "I like to go for a hike"
  as still too difficult. This was not a stale build: its four-word French answer
  passed the previous checks, which still allowed expanding a saved expression.
- Foundations now fixes both the English cue and French answer from the selected
  source: "to go for a hike" → "faire une randonnée". Providers return only a
  source key and private grading guide; they cannot add subjects, verbs, adjectives
  or contexts to either side. Session validation independently rejects expansions.
  AI grading and rating-based selection still work. Repetition is intentional.
- A1 and A2 remain allowed with the existing source restrictions and blend of
  notes/everyday French. New session version 4 replaces older active rounds on
  reload without rewriting ratings, schedules or the active Smart session.
- Passed: 79 tests, lint/TypeScript/build, rating/upgrade integration, real Claude
  and Codex direct recall (including the exact hiking source), fragment/alternative
  grading and article-error detection. The actual screenshot round upgraded in
  the browser to the direct cue; all 21 saved reviews and other learner tables were
  preserved. Full Foundations browser rating/reload/retry/follow-up tests passed.
- Deployed at 08:10 MDT. Six read-only health checks passed; all 25 production
  table fingerprints were unchanged. Backup/runtime:
  `~/.cache/french-tutor-direct-foundations-20260919/before/`.

## Latest update — 2026-09-19: simpler Foundations and less helper text

- Owner still wants easy A1 **and** A2, blending notes and broader French. Short
  A2-labelled note sources were admitting complex pronouns, including Claude's
  `Oui, j’en ai 3` and saved retries such as `Je n’en ai jamais eu`.
- Sources and generated answers now share grammar restrictions and a six-word
  ceiling. Repeated struggles get at most four words, or the existing source
  length if longer. Basic A2 past phrases remain eligible; full source expressions
  must stay intact so a different tense cannot be rated as recall of the original.
  This is a Foundations practice restriction, not a global CEFR reclassification.
- Session version 3 replaces active version 1/2 rounds on reload. Old generated
  exercises cannot return via retries/history, but all ratings still inform recall.
  Schedules and rating transactions are unchanged; no schema migration is needed.
- Removed explanatory subtitles, adaptation sections, "Why this session", "Why
  these", "How progress works", and repetitive helper prose across the app.
  Retained questions, feedback, controls, errors and essential setting information.
- Passed: 79 tests, lint/TypeScript/build, actual rating/upgrade integration, real
  Claude and Codex A1/A2 generation and grading, saved-round upgrade with unchanged
  ratings/schedules/Smart state, all four browser ratings and save-retry flows,
  and 23 pages at phone/desktop widths in light/dark themes. The upgraded learner
  snapshot yielded six note and six everyday sources, covering both A1 and A2.
- Deployed at 00:24 MDT. All 25 production table fingerprints were unchanged;
  six read-only health checks and SQLite integrity/foreign-key checks passed.
  Backup/runtime: `~/.cache/french-tutor-simple-20260919/before/`.
  Provider settings and Codex medium effort are unchanged.

## Latest clarification — 2026-09-16: Foundations allows A1 and A2

- Owner allows both A1 and A2. Foundations uses that range for notes and everyday
  phrases, independently of verb-practice level filters; B1+ stays excluded.
  Keep short core expressions, brief prompts, the eight-word ceiling and saved
  rating behavior. Do not restore long scenarios or force every card into A2.
- Existing version 2 rounds and reviews remain valid. New selections include both
  levels; old version 1 rounds still upgrade through the previously tested flow.
- Passed: 77 unit tests, lint, TypeScript/build, full Foundations integration using
  A2 note and everyday sources (including actual rating writes), and a real Codex
  A2 generation using the learner-data copy. It retained the short source phrase.
- Deployed at 20:26 MDT. All 25 tables matched the pre-activation snapshot and six
  live health checks passed. No migration or production practice reviews.
  Backup/runtime: `~/.cache/french-tutor-foundations-a1-a2-20260916/before/`.

## Latest update — 2026-09-16: keep Foundations easy

- Owner clarified that Foundations is supposed to be easy after seeing a shoe
  return/mail scenario. The selected source was B1 `renvoyer`; the earlier weakness
  selection admitted advanced notes and generation was deliberately A2. Foundations
  now stays at A1 with basic words and short phrases, even after repeated misses.
- Both source types require A1 and at most eight French words. Lesson sources use
  their core French/English rather than longer tutor examples. New prompts use
  `Translate:` with a short English phrase; generated answers are capped at eight
  words, normally fewer, and use familiar present-tense language. Single words and
  small variations are allowed. Ratings and scheduling behavior are preserved.
- New rounds use data version 2. Reloading an active version 1 round starts an
  easier round, retiring the old plan without removing its ratings. Old generated
  texts cannot return through cached retries or generation history. No schema
  migration or change to other modes, provider settings or Codex medium effort.
- Passed: 77 unit tests, lint, TypeScript/build, Foundations transaction/upgrade
  integration, both real Codex and Claude generation/grading, actual saved-round
  upgrade in a disposable phone browser and all existing Foundations browser flows.
  The learner-data copy yields six A1 note expressions and six A1 everyday sources,
  with source lengths of at most three words; the reported B1 source is excluded.
- Deployed at 20:18 MDT. All 25 table contents matched the pre-activation snapshot;
  six live read-only checks, integrity and foreign-key checks passed. Previous
  runtime/database: `~/.cache/french-tutor-foundations-easy-20260916/before/`.
  See `docs/foundations.md` for current behavior and verification.

## Latest update — 2026-09-15: adaptive Foundations

- Owner asked for harder Foundations, a mix of lesson notes and broader French,
  Codex/Claude generation and persistent Again/Hard/Good/Easy selection. The new
  `/practice/phrases` flow uses up to twelve full-sentence questions, normally six
  from each origin. Repeated difficulty leads; saved ratings control due dates
  and whether the exact missed sentence returns or a fresh context is generated.
- Grading/reveal now always precedes explicit self-rating. Feedback and drafts
  survive reload; rating, source schedule and advancement commit atomically.
  Replayed/lost-response saves count once. Up to three same-round recall attempts
  are saved separately and cannot inflate independent mastery. Lesson items keep
  FSRS; everyday expressions use shorter Again/Hard recovery and longer Easy gaps.
- Additive migration: `scripts/migrate-2026-09-15-foundations.sql` adds only
  `foundations_sessions`, `foundations_reviews` and indexes. Details and validation:
  `docs/foundations.md`. Existing legacy APIs remain available to other modes.
- Tests passed: 76 unit tests, lint, TypeScript, isolated production build,
  Foundations transaction/selection/race integration, Smart regression and browser
  phone/desktop light/dark checks, including a lost reply after rating commit.
  Real Codex generation/alternative-answer/error grading passed at medium. Claude
  hit its subscription session limit, so its real-provider check remains incomplete.
  An initial source-word substitution prompted explicit short-expression validation.
- Deployed at 19:35 MDT. All 23 pre-existing tables matched byte-content
  fingerprints before/after migration and activation, including the active Smart
  round. New Foundations tables were empty; no live learning reviews were tested.
  Six live read-only health checks and SQLite integrity/foreign-key checks passed.
  Previous runtime and database: `~/.cache/french-tutor-foundations-20260915/before/`.
  Provider settings, Codex medium effort, Google Docs and cron are unchanged.

## Latest update — 2026-09-09: dashboard and adaptive Smart sessions

- Owner subsequently restored Codex reasoning effort to **medium**. The explicit
  `CODEX_REASONING_EFFORT="medium"` override is in the private `.env.local`; the
  service was restarted and checked. Model remains `gpt-5.6-sol`.
- Deployed at 18:08 MDT. Practice now is exactly three rows: Focus / Smart,
  Topics / Listening, AI conversation / Fresh contexts. Removed the weekly banner
  and duplicate buttons; More practice keeps Sentence builder, Foundations and
  Verb cards, followed by the two progress/review links.
- Smart sessions now select weak/due personal items, Foundations and diverse verbs;
  generate source-specific sentences through the existing enabled provider chain;
  grade meaning/grammar, explain mistakes and insert up to three transfer follow-ups.
  Follow-ups do not inflate SRS/review counts. Typed drafts, prompts, feedback and
  progress survive reload. Original-card and explicit manual-rating fallbacks work
  without AI. Manual ratings support keys 1–4.
- Added only `smart_sessions` and its one-active-session index via
  `scripts/migrate-2026-09-09-smart.sql`. Shared the existing personal review
  transaction logic in `src/lib/items/review.ts`; other item-review behavior stays
  covered by `verify-phase3.ts`. All 22 original tables exactly matched the initial
  backup after activation; no production practice reviews were submitted.
- Validation: 71 tests, lint, TypeScript, production build, Smart integration/race
  tests, existing review/evidence integration, real Codex and Claude generation/
  grading, phone/desktop light/dark layout, failed-save/draft/feedback recovery,
  manual hotkeys, follow-up counters and completion. Live dashboard/API verified.
- Details: `docs/smart-sessions.md`. Backup/runtime rollback:
  `~/.cache/french-tutor-smart-20260909/before/`. Stage `.next` on the same filesystem
  before atomic rename; `/tmp` is a different mount. Initial cross-mount activation
  automatically restored the old runtime; copying into the cache staging area
  resolved it. Temporary app and verification Chromium were stopped.

## Latest update — 2026-09-09: broad audit and repairs

- See `docs/audit-2026-09-09.md` for findings, evidence, caveats, and recovery.
- Deployed validated fixes at 17:34 MDT: patched dependencies (npm audit zero),
  cross-site API write protection, longer bounded Topics question-generation timeouts,
  acknowledged saves/in-flight locking for legacy practice, cancellation-safe audio,
  concurrent settings initialization, unattended lint and corrected integration fixtures.
- All 18 unit files, lint, build, database integrations and phone light/dark browser
  checks passed. Three real AI providers and curriculum generation/grading passed.
  All 40 MP3s verified; 140 interrupted HTTP/browser streams passed without the
  previously reproduced uncaught controller exception. All 33 live health probes passed.
- No production schema migration or test learning reviews. All 22 tables matched the
  pre-activation backup. Existing live activity during the audit was preserved.
  Google Docs were only read; this week's sync succeeded. No cron scripts changed.
- Runtime/database backups: `~/.cache/french-tutor-audit-20260909/before/`.
- Preserve the pre-existing untracked `docs/claude-fable-review-2026-09-03.md`.

## Latest update — 2026-09-07: manual Done / Unfinished for topics

- Added a persistent manual completion control to every topic, including active
  practice screens. Marking a known rule done does not require finishing exercises
  containing unfamiliar words/verbs. It preserves the typed answer and saved lesson.
- Done appears on the Topics list, suppresses Needs review/recommendations, and
  can satisfy prerequisites for later topics. Unfinished restores ordinary eligibility.
  Measured scores, states, attempts, error history and sessions are not changed;
  the marker does not award assessed mastery. Mixed practice behavior is unchanged.
- Additive migration: topic_progress.manual_done, default false. Existing
  scripts/migrate-topics.ts checks for the column before applying. Never db:push.
- Disposable-DB tests passed for migration repeatability, every topic, invalid
  requests, history preservation and prerequisite unlock/relock. TypeScript and
  existing tests passed. Details: docs/topic-completion.md.
- Production build passed and deployed after backing up SQLite to an ignored
  `local.db.before-manual-done-*` file (0600). Migration comparison verified all
  existing table data unchanged; only the new default-false completion field was added.
- Live Topics API verified all 112 topics. Phone light/dark checks passed for active
  session/overview controls, typed-answer preservation, list badge, reload, reversible
  status and failed-save handling. Browser writes were simulated, so no topic was
  marked done on the owner's behalf. Temporary verification browser is closed.

## Latest update — 2026-09-06: less repetitive Focus practice

- New Focus plans give successful production/listening items a 24-hour cooldown;
  later misses clear it. All buckets respect cooldown, with shorter sessions and
  an All caught up screen when needed. FSRS schedules and scores are unchanged.
- Up to three repeated correction/weekly/weak production targets get fresh A2
  contexts via the configured provider chain. Live Codex/gpt-5.6-sol generation
  verified using a disposable DB. Exact repeats and prefix-only grammar rewrites
  are rejected; the generator sees the latest twenty variations for each target.
- Contexts are generated on reaching the card, persisted in item_variations and
  referenced in plan_json. Grading uses variationId, while reviews stay attached
  to the original item. In-flight deduplication and atomic plan comparisons keep
  resume/concurrent loading stable. Labelled original-card fallbacks survive reload.
- Existing open plans remain stable. Start a fresh session abandons the old plan
  without changing ratings and applies the new selection immediately. Generation
  time pauses the ten-minute timer. No database migration or production test reviews.
- Plan unit tests, disposable-DB integration, TypeScript and production build
  passed. Details and limitations: `docs/focus-practice.md`.
- Deployed phone light/dark checks passed for generation/timer, variation grading,
  saved fallback, short sessions, completion and restart. Browser reviews were
  simulated; the temporary browser is closed. No live learner ratings were written.

## Latest update — 2026-09-06: optional final periods in topic answers

- Fixed the reported answer "Elle ne mange pas de soupe" being marked as a minor
  writing slip against "Elle ne mange pas de soupe." Topic grading now treats an
  optional final full stop as equivalent, alongside existing whitespace/case and
  apostrophe normalization. Accents, endings and meaningful internal punctuation
  still require grading. The model prompt and minor-only result handling agree.
- Existing saved feedback no longer shows the slip notice when the submitted and
  corrected answers differ only by these presentation details. No learning-history
  rewrite: the original minor-only answer already counted as conceptually correct.
- Regression coverage includes the user's exact answer reaching the local grader
  without an AI call, plus negative cases for real article/ending/accent differences.

## Latest update — 2026-09-06: Notes editor and dashboard pruning

- Removed Quick choice and Verb drill links from the home dashboard. Added Notes
  in the top navigation. Existing practice routes and automatic targeting remain.
- `/notes` is a live Google Docs text editor for the two italki files and a new
  Personal French Notes Doc created through its button after write authorization.
  Paragraph edits preserve unchanged text runs; writes use Google revision control
  to reject concurrent changes. Drafts stay on screen after errors/conflicts.
- Google Docs write consent completed for the primary account; Gmail/Calendar grants
  preserved. Account/scopes verified before token replacement; previous token backed up.
- Personal French Notes created and connected (ID stored privately in
  `~/.hermes/french-personal-notes.json`). Live app API tests passed for creation reuse,
  appending, paragraph edits with French accents, and stale-revision rejection. The new
  document contains only the heading "Mes notes personnelles de français". Tutor source
  documents were read to verify editing availability and were not modified by testing.
- Tests: six editor behavior tests, six existing sync tests, JS suite and build
  passed. Live private reads and phone light/dark checks passed; save/append/conflict
  and creation UI were tested with simulated responses, followed by live save verification
  using only the new personal document. All three files are now available in Notes.
- See `docs/google-docs-editor.md` for limits and recovery. Weekly imports still
  cover only the two tutor documents. Google OAuth publishing status also remains
  unconfirmed; the previous Audience question has not been answered.

## Latest update — 2026-09-06: prune Weak French navigation

- Removed Weak French from the top navigation at the owner's request. The existing
  page and automatic phrase selection for Focus and Smart practice remain available.
- Owner is considering a replacement Notes page for the two italki Docs and a new
  personal notes Doc. Asked whether to use full Google Docs editor shortcuts or a
  custom in-app editor; implementation awaits that choice. Current Google access is
  read-only, and the third document has not been created or added to weekly imports.

## Latest update — 2026-09-06: weekly shared Google Docs imports

- Connected the owner's two shared italki documents through Hermes's renewed
  `dharun561561@gmail.com` account. Read-only Google Docs permission granted and Docs API enabled.
  The deleted OAuth client was backed up/replaced with the existing valid Desktop client; primary
  credentials/default symlinks are updated. The secondary account was not reauthorized.
- Hermes cron job `37f28ba80922` (**French Tutor - weekly italki notes**) runs `0 0 * * 3`:
  Wednesday 00:00 America/Denver. Confirmed system timezone and next run September 9, 2026 at 00:00 MDT.
  Script-only, local delivery; no emails or messages to other people. Gateway is active.
- Tested launcher installed at `~/.hermes/scripts/french-google-docs-weekly.sh`; it starts the
  dedicated `french-google-docs-sync.service` worker (two-hour timeout). Configuration with the two
  selected IDs is private in `~/.hermes/french-google-docs.json`. Code lives in this repository.
- All document tabs and table text are read. The worker checkpoints snapshots/seen paragraphs and
  pending extraction IDs in ignored `.google-docs-sync/state.json`. It imports changed/new sections,
  avoids formatting/reordering duplicates, preserves source links, and never writes to Google Docs.
- Atomic intake reuses the same batch after repeated/lost responses; extraction resumes saved batches
  and does not overwrite prepared drafts. Imports await the user's review/approval. Learning scores
  and items are not changed by sync alone. Source-note deletions do not erase study history.
- Import page shows sources, weekly schedule, last sync/attention status and preparing/ready drafts.
  Review page supports pending preparation, polling and a link to the original Doc.
- Validation in isolated safety worktree `/tmp/french-tutor-google-docs-safety`: six Python sync tests,
  disposable-DB integration including concurrent intake and unchanged learner rows, TypeScript, full
  unit suite, launcher fixture, systemd unit validation and production build passed. No DB migration.
- Initial import completed: 13 prepared review sections / 175 proposed items, including preserved
  strikethrough correction context. Zero pending extractions or errors. All 27 existing learner rows
  were byte-for-byte unchanged. A subsequent live sync created no new batches/items.
- Live phone light/dark checks passed for the status panel, both document links, preparation and
  prepared review screens. Screenshots: `~/snap/chromium/common/shots/google-docs-*.png`.
  Temporary verification browser is closed; the worker is inactive after successful completion.
- OAuth app publishing status must be checked with the owner: Testing can expire refresh tokens
  after seven days. This was asked during setup; a reply was still pending at this checkpoint.
- Operations/recovery details: `docs/google-docs-sync.md`. Keep the unrelated untracked Sep3 review
  document out of commits.

## Latest update — 2026-09-06: theory on topic overviews

- Topic overviews retain Controlled accuracy and Independent production, and remove the Theory
  self-report and Speaking / automaticity metric cards. The earlier assisted-answer notice is gone.
- Replaced Explain the rule with an expanded Theory section at the bottom of every topic overview.
  It loads automatically, including for topics whose practice prerequisites are not yet met.
  Existing practice/theory sessions and speaking practice remain available through the lesson flow.
- `/api/topics/theory?id=…` generates general reference theory without starting a session or changing
  learner progress. First visits may take a moment; loading/error/retry states are independent of
  practice. Results persist in ignored `topic-theory-cache/`, keyed by topic content and cache version.
  No migration needed. Concurrent requests share generation; invalid caches regenerate; failures retry.
- Unit coverage checks caching/concurrency, corruption recovery, failed generation retry and access
  for every catalog topic. The cache can be regenerated on a fresh installation.
- TypeScript, unit suite and production build passed. Live phone light/dark checks verified theory
  on practiced and prerequisite-locked topics, cached reload, invalid-topic 404 and unchanged scores,
  progress states and sessions. Screenshots: `~/snap/chromium/common/shots/topic-theory-*.png`.
  Deployed via `french-tutor.service`; temporary verification browser closed afterward.

## Latest update — 2026-09-06: simpler Topics page

- Removed the Daily mix button and Next new topic / Worth revisiting cards from the Topics
  overview. Language Transfer now leads directly into search, filters and the coloured topic list.
- Removed the introductory sentence below the heading and "in ChatGPT" from topic detail
  coverage labels in the preceding update. These are presentation changes only.

## Latest update — 2026-09-05: topic colours

- Topics rows and recommendation cards now use green for previously practiced topics (including
  imported practice history or recorded production/mixed attempts), red for not-started topics,
  and amber for partly covered/in-progress topics. A text legend explains the colours.
- Light/dark themes use tinted backgrounds, coloured left borders and readable headings. Existing
  state/review/accuracy labels remain; green indicates practice history, not certified mastery.
- Presentation-only change; no learner data or schema changes. TypeScript, unit suite, build and
  phone light/dark rendering checks passed. Deployed through `french-tutor.service`.

## Latest update — 2026-09-05: Language Transfer French audio

- Added **Topics → Language Transfer** at `/topics/language-transfer`, with all 40 lessons from
  Language Transfer's official free French download. About 6 hours 37 minutes of audio.
- Player has native audio controls, ±15-second seeking, speed selection, previous/next lessons,
  automatic position/speed/lesson resume and listened status. Progress stays in this browser;
  no grammar scores or database rows are changed. No autoplay/automatic next lesson.
- Official MP3s are installed in ignored `audio/language-transfer-french/` (~364 MiB). They are NOT
  in Git. Fresh checkout/recovery: `python3 scripts/install-language-transfer.py`; requires ffprobe.
  All 40 durations, sizes and SHA-256 hashes are tracked in `src/lib/language-transfer-lessons.json`.
- Audio endpoints `/api/language-transfer/1` through `/40` support HEAD and byte-range seeking.
  They serve local files only. The app credits and links to the official project.
- Verification passed: TypeScript, unit suite (56 individual tests across 13 files), build, all
  40 file hashes/HEAD/seek ranges, and actual phone-browser playback, seeking, speed, switching,
  reload/resume, completion and last-lesson bounds. Screenshots: `language-transfer-*.png` under
  `~/snap/chromium/common/shots/`. Full details: `docs/language-transfer.md`.
- Service restarted successfully. Live page returned 200 and all 40 audio endpoints returned correct
  206 byte ranges. No DB migration was needed. Disposable test app/browser are stopped afterward.
- Owner's session instruction to commit/push to main applies; the commit containing this section
  is the audio-feature checkpoint. Preserve the unrelated untracked Sep3 review note.

## Completed — 2026-09-05: Topics, weekly practice and both Claude reviews

Owner resumed the paused work, then explicitly asked to commit and push to `main` afterward.
Implementation and review fixes are deployed and verified. This section supersedes all historical
pause/uncommitted/provider-policy notes below. The release checkpoint is the commit containing
this section; use `git log -1` / `origin/main` for its identifier.

- The original 21 Fable findings were addressed, with the stale migration/API claims corrected.
  Follow-up Fable/max review completed successfully: session `1c22064c-93fb-44f4-b896-3a41d3e71b5c`,
  service `french-topics-fix-review-20260905.service` inactive/dead, Result=success, exit 0.
  Reports: `docs/claude-fable-topics-review-20260905.md` and
  `docs/claude-fable-topics-fixes-20260905.md` (original JSON envelopes also retained).
- The follow-up's eight findings and minor date-label issue were fixed and regression-tested.
  No third review was launched. Exact dispositions and non-blocking notes:
  `docs/topics-review-resolution.md`.
- Maintenance dates are separate from pending error retests. Early successful voluntary checks
  preserve spacing; failed assessments/recurring errors restart it. Actual delayed tag retrieval
  clears deadlines. In-topic retest constraints are bounded per batch; other subrules stay varied.
- `needs_theory` persists across interrupted sessions; `last_studied_at` tracks own-topic study
  without drifting during mixes. Due maintained topics receive enough written mix retrieval for
  maintenance credit even with the full catalog. Cleared error counts restart on a later slip.
- Grading outages preserve exact ungraded answers without accuracy/error penalties. Up to five
  replacement questions recover brief outages, including correct per-topic routing in daily mixes.
  Generation failure preserves question/feedback for retry. Real API timeouts have no hidden retries.
- Additive migrations are repeatable through `scripts/migrate-topics.ts` from the repo root with an
  explicit local DB URL. It creates the original tables, then transactionally adds/backfills
  `maintenance_due_at`, `needs_theory`, and `last_studied_at`. Stop the app and back up first;
  never run `db:push` on production. Both schema files are included in Drizzle config.
- Production backup: `local.db.bak-pre-topics-review-20260905-120830`. Integrity check passed;
  before/after hashes of learner items, reviews, imports, tutor usage, settings and topic attempts
  matched. 27 learning items, 33 reviews, 8 batches, zero fabricated topic attempts preserved.
- Live service is active on loopback :8095. Home, Topics, direct-object detail and Topics API returned
  200 after restart; 112 topics, direct-objects recommended new, article-negation recommended review.
  All three structured providers remain enabled; order is Codex → Claude → OpenAI API.
- Validation: TypeScript, all 54 individual unit tests (12 files), production build, original Topics
  integration, expanded Fable regressions, weekly-phrase integration, repeated migration on a
  production copy, stalled-local-API timeout, real Codex theory/questions/minor/conceptual grading,
  and phone regressions including outage/reload/hints/reveal/stale-tab/Smart-fallback behavior.
  Guide: `docs/topics-testing.md`. Screenshots: `~/snap/chromium/common/shots/topics-fixes-*.png`.
- Temporary test apps :8097 and Chromium :9236 are stopped after verification. Disposable data/logs
  remain under `/tmp/french-topics-review-validation/` and `/tmp/french-topics-review-*.log`.
- Keep the unrelated untracked Sep3 report `docs/claude-fable-review-2026-09-03.md` out of this release.

## Historical pause — owner request, 2026-09-05

Owner asked: “complete? can you pause and update the hand off?” Implementation is deployed;
the requested Fable/max review has completed, but its findings are NOT fixed yet. Stop here.
Do not start fixes, commit or push until the owner asks to resume. This pause only updates docs.

### Completed review and next work

- Service `french-topics-fable-review-20260905.service`: inactive/dead, Result=success,
  ExecMainStatus=0. JSON envelope: subtype=success, is_error=false.
- Readable full report: `docs/claude-fable-topics-review-20260905.md`.
  Original JSON: same stem `.json`; empty stderr log: same stem `.log`.
  Session: `d11ee8a3-9446-40b3-8ddd-f2226e607b45`. No review is still running.
- Reviewer reported 21 prioritized findings plus optional improvements. These are static-review
  findings; reproduce them before changing behavior. Its main recommendation is to address
  state transitions, due-date derivation and provider-outage behavior first.
- Priority checks when resumed:
  1. Ending guided practice early should not falsely trigger reteaching on return.
  2. Passing “Check what I remember” must preserve an existing maintenance schedule/level.
  3. Reading theory must not erase REVISIT_REQUIRED or bypass targeted remediation.
  4. Pending zero-weight error tags must actually be retested; stale review times must not keep
     topics permanently due. Derive one earliest due date across tags instead of last-tag wins.
  5. Handle grading outages without forcing a penalized Reveal; validate ungraded denominators.
  6. Allow continued work on already-started topics if an earlier prerequisite later weakens.
  7. Include curriculum tables in Drizzle's schema config; never run db:push on production.
  8. Make communication IDs stable, validate mixed mode/topic combinations, protect completed
     results from retried Leave, and test the remaining UI/retry/timeouts noted in the report.
- Add regression tests for these currently under-tested branches: early leave/resume,
  maintenance revisit, theory refresh during revisit-required, multi-tag deadlines, delayed error
  retrieval, provider failures, oral/reveal, daily-mix remediation and concurrent tabs.
- Stale/uncertain reviewer claims already checked (do not blindly “fix” them):
  * Topics migration/backup ARE documented below. “No schema migration needed” applies only to
    the older weekly-phrase feature. Fresh/restore DB migration ergonomics can still be improved.
  * Production `settings.extract_providers` is confirmed `{"codex":true,"claude":true,"openai":true}`.
    API fallback is enabled, as the owner requested. Historical API-off notes are superseded.
- Final deployed bundle includes English instructions/hints/explanations. Existing phone screenshots
  captured the flow before that final prompt adjustment, so some show old French instructions.
- Production check at pause: zero topic attempts (no fabricated learner results). Existing lesson
  data is preserved. The production app was restarted and its Topics API returned112 topics with
  direct-objects as next new and article-negation as recommended review.
- Temporary browser (:9236) and isolated test app (:8097) were stopped after verification.
  Disposable DB copies remain under `/tmp/french-topics-check-8v8ffc/` for reference only.
- All new Topics/weekly-phrase code and docs are still uncommitted. Many required files are UNTRACKED;
  preserve/include them when the owner eventually requests a commit. Keep the unrelated Sep3 report.

## Latest update — 2026-09-05: Topics curriculum and background review

- `/topics` and `/topics/[id]` provide individual topic lessons, voluntary revisits and a daily mix.
  Dashboard Topics replaces View Active 10; owner requested removal of the “Woven into...” sentence.
- 112 catalog entries preserve the owner's ChatGPT history as coverage, not invented scores:
  covered/partial grammar, new grammar sequence, later topics, 10 pronunciation modules, 38
  communication units. Direct object pronouns is the first recommended NEW grammar topic.
- New flow: short English theory → five guided questions → twenty independent production questions.
  >=85% qualifies for maintenance; 70–84% targets subrules; below70% short refresh and guided practice.
  Exact submitted answer is retained. AI separates minor writing slips from conceptual grammar errors.
  Hints/reveals/remediation cannot inflate independent accuracy. Oral work is self-reported speaking
  followed by typing, not microphone assessment or proof of conversational automaticity.
- Four additive tables in `src/lib/curriculum/schema.ts`; migration
  `scripts/migrate-2026-09-05-topics.sql` applied with service stopped. Backup:
  `local.db.bak-pre-topics-20260905`. Integrity check passed; 27 learning_items,33 item_reviews,
  8 import_batches preserved. No fabricated topic attempts in production.
- Persistent category errors, immediate follow-ups, three-question repeated-error drills,
  delayed/next-day retrieval, expanding maintenance and resumable sessions are implemented.
- Owner explicitly changed API policy: all three structured providers are enabled. Order remains
  Codex gpt-5.6-sol/medium → Claude opus/high → OpenAI API. Old “keep API off” notes below are superseded.
  Both CLI models passed live connectivity checks. Real Codex generation and minor-vs-conceptual
  grading passed. All new exercise instructions, hints and explanations are explicitly ENGLISH.
- Validation: TypeScript, unit suite, production builds, `scripts/verify-topics.ts` on disposable
  migrated copies, `scripts/smoke-topics.ts` real AI, Chromium CDP interaction with an isolated
  test app. Phone flow: topic → theory → answer → correction → reload → follow-up → reveal.
  Screenshots: `~/snap/chromium/common/shots/topics-*.png`. Testing guide: `docs/topics-testing.md`.
- Owner requested a detached Claude **fable / max** review once implementation was done. Started:
  `french-topics-fable-review-20260905.service`, session `d11ee8a3-9446-40b3-8ddd-f2226e607b45`.
  Prompt: `docs/topics-review-request.md`. Report JSON: `docs/claude-fable-topics-review-20260905.json`;
  stderr: same stem `.log`. Read-only Read/Glob/Grep tools; max80 turns, one-hour ceiling.
  Review is now complete; see PAUSED section above and the readable `.md` report. User lingering
  kept it running after terminal closure. No auto-fixes or commits authorized by this review.
- All Topics and weekly-phrase changes remain uncommitted. Preserve the unrelated Sep3 review doc.

## Latest update — 2026-09-05: weekly phrases inside practice

- Owner replaced the manual Tutor Mode workflow with automatic phrase practice. `/tutor` now
  redirects to `/practice/focus`; dashboard and Weak French link directly to practice.
- New Focus plans reserve three weekly production cards and prefer other weekly phrases for the
  two listening cards, alongside due reviews and corrections. Existing sessions still resume.
- Smart sessions weave personal lesson cards between legacy vocabulary/verb cards (roughly one
  personal card in three). `/api/items/session` selects weekly phrases first, then due lesson items.
- Weekly phrases rotate by least-recent actual review across all directions. Suspended/missing
  items are filtered; answers use `cardFor` so prompts match the existing grader.
- Smart personal cards show the submitted answer, use existing item grading and FSRS review,
  and retain a request ID when retrying failed saves. They never create real-tutor usage evidence.
- Historical tutor usage data and its API remain intact. No schema migration is needed.
- Validation: TypeScript, unit suite, production build, phone rendering, and
  `scripts/verify-weekly-practice.ts` against a disposable DB copy passed. The integration check
  covers selection, exact grading, retry idempotency, rotation, suspension, Focus mix and resume.
- Service restarted successfully. These changes have not yet been committed or pushed.

_Written 2026-09-02 ~19:00 MDT by Claude Code, mid-build. Read fully before touching anything._

## 0. What this is

A personal French-learning app (Next.js 15 App Router, Drizzle + libSQL/SQLite, Tailwind/shadcn),
self-hosted on this box and used from the owner's phone over Tailscale. The owner (Dharun) is A2,
in Alliance Française A2.2, takes frequent iTalki lessons, targets TCF Canada NCLC 5 → NCLC 7.
Listening is his weakest skill.

Two things were built today on top of the existing app:

1. **Part A** — moved off Vercel/Turso to local (done, verified).
2. **Part B** — "lesson notes → active recall" system. Phase 1 (import) done and verified with real
   handwriting. Provider switch (Codex/Claude/API) done. Phase 2 (FSRS review) built and mostly
   verified — see §6 for exactly what's pending.

The approved design lives at `~/.claude/plans/modular-orbiting-acorn.md`. The full feature spec
(18 features, learning principles, implementation order) came from the owner verbatim and is
summarised in §8. **Phases 3–5 have not been designed — plan them properly before coding.**

## 1. Runtime & workflow (non-negotiable)

| Thing | Value |
|---|---|
| Repo | `/home/multi_mind/French-tutor` (clone of `Dharun2308/French-tutor`, base `be2ad78`). **Nothing committed yet** — all of today's work is uncommitted. Owner hasn't asked for commits. |
| Service | user unit `french-tutor.service` → `next start -p 8095 -H 127.0.0.1`. **Loopback only on purpose** (app has zero auth; LAN has SMB). |
| Phone URL | `https://multimind.tail8a8aef.ts.net:10000` (tailscale serve → 8095). 443 = journal-digitizer, 8443 = jarvis. |
| DB | `file:/home/multi_mind/French-tutor/local.db` (absolute path in `.env.local`). Backup from before Phase 2 migration: `local.db.bak-pre-phase2`. |
| Env | `.env.local` (gitignored): `TURSO_DATABASE_URL`, `OPENAI_API_KEY` (same key as `~/.jarvis/.env`), `OPENAI_MODEL=gpt-5-mini`, `OPENAI_TTS_MODEL`, `OPENAI_VISION_MODEL=gpt-5`. Provider knobs documented in `.env.example`. |
| Node | `/home/multi_mind/.local/bin/node` v22. `codex` and `claude` CLIs at `~/.local/bin/`. |

**Rules**
- `systemctl --user stop french-tutor` before `npm run dev` or any schema change (shared SQLite file).
- Ship a change: `npx tsc --noEmit && npm test && npm run build && systemctl --user restart french-tutor`.
- `npm test` = `node --test` on pure modules only (`tests/*.test.ts`). 19 tests, all green as of writing.
- **Do NOT run `npm run db:push` against `local.db` with data in `learning_items`** — see §4.1.
- Verify UI by rendering, not by grepping CSS. Headless chromium on this box is snap-confined: it can
  only write to a non-hidden `$HOME` path, e.g. `~/snap/chromium/common/shots/x.png`. Use
  `--virtual-time-budget=5000 --window-size=390,844` for phone views.
- The owner steers by stating requirements; don't give him multiple-choice menus. One question at a time.
- Owner's real data: **`import_batches` id 3 (14 items, his real notebook page) — never wipe it.**
  Batches 1–2 were my test data (deleted). Batch 4 was a verification run (discarded).
- The old **Vercel deployment is still live and public** (`french-tutor-two.vercel.app`) with no auth on
  his OpenAI key. Flagged to him; he hasn't decided. Don't touch Vercel/Turso without asking.

## 2. Architecture — what exists

### Pre-existing (don't break)
- `cards` (verb conjugations, SM-2 state) and `phrases` (868 seeded foundation phrases, SM-2 state on the
  row). Scheduler in `src/lib/srs.ts`. **Left untouched by design** — FSRS is only for new items.
- `src/lib/openai.ts` `chatJSON()` — strict JSON-schema completions. I added optional `images?: string[]`
  (data URLs) + `getVisionModel()`. Used by TTS, sentence builder, translate, mnemonic — still on the API key.
- `src/lib/normalize.ts` — `compareAnswerFlexible` (Damerau typo tolerance, accents meaningful),
  `basicClean`, `stripAccents`. Reused heavily.
- `src/components/rate-buttons.tsx` — Again/Hard/Good/Easy = ratings 0..3. `practice-shell.tsx`,
  `accent-bar.tsx`, `speak-button.tsx`, `hooks/use-hotkeys.ts` (hotkeys ignored while focus is in an input).
- `src/lib/seed/ensure-seeded.ts` — the app's own additive-migration mechanism (try/caught `ALTER TABLE ADD COLUMN`).

### Phase 1 — Import Lesson Notes (done)
| File | Role |
|---|---|
| `src/app/import/page.tsx` | Camera / photo library / paste text. Client downscales to 1600px JPEG q0.8. Shows `<ProviderStrip/>`. On 502-with-batchId it still navigates to the review page (which shows Retry). |
| `src/app/import/review/page.tsx` | Approval list (checkbox, type badge, tap-to-set stars, edit-in-place, delete, notebook photos, sticky "Add N"). States: pending / failed (Retry + Discard) / reviewed / discarded. Wrapped in `<Suspense>` because of `useSearchParams`. |
| `src/app/api/import/extract/route.ts` | New batch **or** `{batchId}` retry. Stores photos under `uploads/<batch>/`, runs the provider chain, annotates duplicates, stores result on `import_batches.extracted_json`. On total failure: keeps batch, sets `extract_error` + `provider_log`, returns 502 `{batchId, attempts, retryable:true}`. **Writes nothing to `learning_items`.** |
| `src/app/api/import/commit/route.ts` | **Only writer of `learning_items`.** Merges on `norm_key` (encounter_count++, importance += priority, priority = max, appends example to `extra_examples`, correction outranks type). Sets `due_at = now`. |
| `src/app/api/import/batches/route.ts` | GET list / GET `?id=` (includes `providerLog`, `extractError`, `model`) / PATCH discard or label. |
| `src/app/api/import/image/route.ts` | Serves `?batch=&n=` from disk; file name resolved server-side. |
| `src/lib/import/extract-prompt.ts` | Zod + JSON schema + system prompt encoding the owner's 10 extraction rules and profile. Lenient wire schema (priority/confidence clamped). |
| `src/lib/import/norm-key.ts` | `normKey` (accents kept, punctuation/case/annotations dropped), `looseKey` (accent-insensitive, warn only), `splitVariants`. |
| `src/lib/import/dedupe.ts` | Checks `learning_items` **and** seeded `phrases`. |
| `src/lib/import/storage.ts` | `uploads/` dir helpers. |

### Provider layer (done)
`src/lib/ai/providers.ts` — `runStructured(req, zodSchema, enabled)` tries **codex → claude → openai**
in fixed order, logs every attempt to `provider_events`, throws `AllProvidersFailed` with all attempts.
`src/lib/ai/cli-args.ts` — pure arg builders (tested). `src/app/api/ai/providers/route.ts` — GET status,
POST `{provider}` = Test button. `src/components/provider-status.tsx` — `<ProviderSettings/>` (Settings
page, toggles save immediately via `PUT /api/settings {extractProviders:{id:bool}}`) and `<ProviderStrip/>`
(Import page). Enabled set lives in `settings.extract_providers` JSON; default
`{"codex":true,"claude":true,"openai":false}` — **owner said keep API off.**

- Codex: `codex exec -i … -m gpt-5.6-sol -c model_reasoning_effort=medium --output-schema f -o out -s read-only --skip-git-repo-check -C tmpdir "<prompt>"`, `OPENAI_API_KEY` stripped from env → ChatGPT-account auth. Owner chose sol/medium on 2026-09-03; this model had previously been rejected by the local ChatGPT-account CLI, so verify it and expect automatic Claude fallback if unsupported.
- Claude: `claude -p --allowedTools Read --output-format json --json-schema '<json>' --model opus --effort high --max-turns N --no-session-persistence "<prompt>"`, `ANTHROPIC_API_KEY`/`CLAUDECODE`/`CLAUDE_CODE_ENTRYPOINT` stripped. Result in `structured_output`. Owner chose opus/high on 2026-09-03.
- OpenAI: existing `chatJSON` with images as data URLs. Off by default.

### Phase 2 — FSRS review (built; see §6 for verification status)
| File | Role |
|---|---|
| `src/lib/fsrs.ts` | `ts-fsrs@5.4.2` wrapper: `applyItemRating(itemSrs, rating0..3, now)`, `retrievability`, state labels. Fuzz + short-term learning steps on. |
| `src/lib/items/card.ts` | `cardFor(item)` — production-first face: if the item has a tutor example, prompt = `exampleEn`, target = `exampleFr`; else `english` → `french`. Server-side so queue and grader agree. |
| `src/lib/items/grade-prompt.ts` | Verdicts CORRECT / ACCEPTABLE / MINOR_ERROR / WRONG + error_type + corrected + reason. |
| `src/app/api/items/next/route.ts` | Due queue (`due_at <= now`, not suspended), overdue first then priority. |
| `src/app/api/items/review/route.ts` | Applies FSRS, updates counters (review/success/failure, per-direction seen/correct), inserts `item_reviews`. |
| `src/app/api/ai/grade-item/route.ts` | Stage 1 local: `exact` → CORRECT, `accent-typo` → MINOR_ERROR. **Everything else (incl. 1–2 letter slips) → AI**, because `manger`/`mangé` is a grammar error not a typo (owner's own example). If all providers fail: typo → ACCEPTABLE-with-caveat, else UNGRADED — never blocks the session. |
| `src/app/practice/items/page.tsx` | EN prompt → type FR → Check → verdict + corrected + reason + key phrase + speak → RateButtons (Enter = suggested, 1–4 override) → next. "I don't know" reveals with Again suggested. |
| Dashboard | "Import lesson notes" card (badges: N failed / N to review) and "Review lesson items" card (N due). `/api/stats` gained `learningItemsTotal/ThisWeek/Due`, `importsPending/Failed`. |

### Schema (all in `src/lib/db/schema.ts`)
`import_batches`, `learning_items` (content + dedupe + FSRS + metrics + per-direction counters +
`suspended`), `item_reviews` (append-only log with FSRS snapshot), `provider_events`,
`settings.extract_providers`. Design call (owner can override): **one FSRS schedule per item, three
mastery counters** (production/recognition/listening) — not three schedules. Since 2026-09-03 only
production/recognition reviews move that schedule; listening logs evidence and counters, and a failed
listening attempt sets `due_at = now` (`applyListeningRating` in `lib/fsrs.ts`).

## 3. Verified today (real calls, real rendering)
- Part A end to end incl. phone screenshots and a live OpenAI sentence-builder call.
- Phase 1: text-path and image-path extraction (both found strikethrough corrections), dedupe vs seeded
  phrases, merge on re-import, 409 guards, image route (200/404/400), phone screenshots of import + review.
- Owner imported a real notebook page himself (batch 3) and said "it works".
- Provider Test button: Codex `gpt-5.6-terra` ok in 4.5 s. Claude failed *only* because of the
  arg-order bug in §4.2, which is now fixed (tests added) — **re-test after rebuild is still pending, see §6.**
- Grading (temp item, deleted after): exact → CORRECT local; wrong → WRONG via Codex in 6.5 s with a
  correct reason. FSRS: Good → Learning/+10 min; Again → relearn; counters and `item_reviews` rows correct.
- Failure UI: review page renders "Extraction failed" with per-provider errors, Retry, Discard, and the
  photo — screenshot confirmed. Dashboard, items page, import strip render correctly on phone.

## 4. Gotchas that cost time — don't rediscover them

### 4.1 drizzle-kit push will DESTROY `learning_items`
`drizzle-kit push` mis-reads `.default(0)` / `.default(false)` as "no default" and offers to *truncate
the table* to add the columns. I applied the Phase 2 DDL by hand instead:
`scripts/migrate-2026-09-02-phase2.sql` (additive `ALTER TABLE ADD COLUMN … DEFAULT 0`, new tables
copied from `drizzle-kit generate`). After that, push reported no destructive changes. **For future
schema changes: write additive SQL the same way, or use `sql\`0\`` as the default (which push accepts —
`due_at` uses it).** `drizzle/` is gitignored. Keep `local.db.bak-*` backups before migrating.

### 4.2 CLI variadic flags eat the prompt
`codex exec -i <FILE>...` and `claude --allowedTools <tools...>` are variadic. If the prompt follows them
directly it is consumed as a file/tool name and the CLI says "No prompt provided". The prompt must be
the last arg with a non-variadic flag in between. Enforced by `tests/cli-args.test.ts`.

### 4.3 Codex specifics
- Spawn with **stdin closed** (`stdio: ["ignore", …]`) or `codex exec` blocks forever on "Reading additional input from stdin…".
- Under a ChatGPT login only these models work: `gpt-5.6-terra`, `gpt-5.6-luna`, `gpt-5.5`, `gpt-5.4-mini`.
  `gpt-5`, `gpt-5-codex`, `gpt-5.4`, and the owner's `config.toml` model `gpt-5.6-sol` are rejected
  ("not supported when using Codex with a ChatGPT account"). The app passes `-m` explicitly, so it does
  not depend on `config.toml` — but the owner's own `codex-*` skills may be broken by that config. Flagged, not fixed.
- Transient 401 "token expired" lines appear in stderr during refresh; the real reason is the **last
  `ERROR:` line**. Once I saw "You've hit your usage limit … try again at Sep 7" and it went away minutes later.
- Sandbox `read-only` + `-C <tmpdir>` so it never scans the repo; `-o` is written by the CLI itself, not the model.

### 4.4 Claude CLI specifics
`--json-schema '<inline json>'` → `structured_output` in the `--output-format json` envelope.
Read tool renders images to the model; pass absolute paths and set cwd to the images' dir.
`--effort low|medium|high` exists. Strip `ANTHROPIC_API_KEY` or it bills the API (this box has a history
of exactly that with Hermes cron).

### 4.5 Misc
- Next 15: any client page using `useSearchParams` must be inside `<Suspense>` or the build fails.
- SQLite FK cascades are **not enforced** (no `PRAGMA foreign_keys=ON` in the libsql client). Deleting a
  `learning_items` row directly leaves orphan `item_reviews`; the app never deletes items yet. If you add
  delete/suspend, delete children explicitly or enable the pragma.
- `ensureSeeded()` auto-merges all phrase categories into settings only when *it* inserts phrases; a plain
  `npm run seed` leaves 5 of 30 categories active. Prod settings were replayed via `PUT /api/settings`.
- Extraction takes ~5–15 s on Codex/Claude vs 45–60 s on the OpenAI API path.

## 5. Test data hygiene
`learning_items` currently = the owner's 14 real items (batch 3). If you need to exercise grading/review,
insert a temp row with a unique `norm_key`, use it, then delete it **and** its `item_reviews` rows.

## 6. Continuation status (Codex, 2026-09-02 ~19:45 MDT)

The Phase 2 verification work below is complete unless explicitly noted:

1. **Provider checks:** Codex photo extraction succeeded with `codex:gpt-5.6-terra` and one successful
   provider attempt (verification batch 8, 12 extracted items, then discarded). Claude's corrected CLI
   invocation reached the service, but the subscription returned `You've hit your session limit · resets
   10pm (America/Denver)`, so a successful Claude response still needs a re-test after that reset. The app
   now extracts this useful message from Claude's JSON error envelope instead of displaying raw JSON.
2. **Grading:** `Je n'ai pas encore manger.` against `Je n'ai pas encore mangé.` returned `MINOR_ERROR`,
   `errorType: conjugation`, via Codex. The temporary item and any review rows were deleted afterward;
   `learning_items` remains the owner's 14 rows.
3. **Failure/retry e2e:** all providers disabled → 502 with retained batch 9 → phone render showed Retry
   and Discard → original provider settings restored → Retry succeeded via Codex → batch discarded.
   Final settings are `{"codex":true,"claude":true,"openai":false}`.
4. **Phone rendering:** Settings was rendered at 390×4200 and the failed-import page at 390×844.
   Long provider errors now use defensive wrapping; the deployed Settings page no longer overflows.
5. **Shipping gate:** `npx tsc --noEmit`, `npm test`, and `npm run build` passed; `french-tutor.service`
   was restarted and confirmed active.

Still optional: update `~/.claude/projects/-home-multi-mind/memory/french-tutor-local.md` if Claude's
separate memory should mirror this handoff. Phase 3 was subsequently designed and shipped; see §9.

## 7. Roadmap (owner-approved order; design each before building)
- **Phase 3 — shipped 2026-09-02**: weak-items engine ("Weak French": low retrievability + failures + recent corrections +
  usefulness − spontaneous usage), **Active 10** weekly selection with pin/unpin, **Tutor Mode** page
  (instruction text for the iTalki tutor; post-lesson "used naturally / with help / didn't" →
  `spontaneous_usage_count`, weighted above a flashcard pass), **recurring-error log** (`error_patterns`
  table from `item_reviews.verdict/error_type`).
- **Phase 4 — shipped 2026-09-02**: listening mode (1x/0.85x/0.7x replay, transcript hidden until attempt,
  `listening_*` evidence), disk-cached OpenAI TTS with free browser fallback, cached A2 variations for
  repeatedly missed items, and AI conversation practice that secretly targets weak items.
- **Phase 5 — shipped 2026-09-02**: evidence-only analytics, adaptive 12-card/10-minute sessions using the
  40/25/20/15 mix, weekly review with on-demand cached AI summary, and a deliberately non-scoring TCF/NCLC
  readiness evidence panel.
- Schema was shaped so these are additive: `item_reviews`, `spontaneous_usage_count`, per-direction counters,
  `grammar_topic`, `suspended` already exist.

## 8. Owner's constraints (verbatim intent)
Active recall > rereading · production > recognition · spaced repetition > cramming · personal errors >
generic lists · phrases in context > isolated words · listening to known language > native firehose ·
spontaneous usage > memorised answers · human tutor > AI-only · consistency > marathons.
UX rule: after a lesson → photograph → ~8 proposals → approve in 60 s → done. No manual deck/tag/date
upkeep. Never auto-insert AI output. Don't make every A2 lesson TCF prep yet. No gamification clutter.

## 9. Phase 3 production state (Codex, 2026-09-02)

- Design: `docs/phase-3-design.md`.
- Added deterministic Weak French ranking, weekly Active 10 with pin/unpin/replace, Tutor Mode with
  idempotent natural/helped/not-used feedback, and recurring-error evidence/aggregation.
- Added `item_reviews.error_type/corrected_answer/grade_reason`, `active_selections`,
  `tutor_usage_events`, and `error_patterns` with the additive migration
  `scripts/migrate-2026-09-02-phase3.sql`.
- Production backup before migration: `local.db.bak-pre-phase3`. Migration integrity check passed;
  batch 3 and all 14 owner items were preserved.
- The first real Active 10 was generated for the week of 2026-08-31. No fake tutor usage or review
  outcomes were written to production.
- Dashboard was simplified into a compact, conversation-first layout. Phone and desktop renders passed.
- Verification: TypeScript, 31 unit tests, production build, disposable-DB integration test, API probes,
  and phone/desktop screenshots all passed. `french-tutor.service` was active afterward.

## 10. Phases 4–5 production state (Codex, 2026-09-02)

- Designs: `docs/phase-4-design.md` and `docs/phase-5-design.md`.
- Additive migrations: `scripts/migrate-2026-09-02-phase4.sql` and
  `scripts/migrate-2026-09-02-phase5.sql`; backup is `local.db.bak-pre-phase4`.
- New pages: `/practice/listening`, `/practice/variations`, `/conversation`, `/practice/focus`,
  `/progress`, and `/weekly`.
- AI speech is still opt-in via Settings. OpenAI MP3s persist under ignored `tts-cache/`; slower playback
  reuses the same recording. No TTS/API call occurs until the learner taps Listen with OpenAI speech enabled.
- Fresh contexts unlock after two misses. Conversation targets stay hidden until Finish, and AI practice
  use is intentionally not counted as real tutor/spontaneous evidence.
- Weekly summaries run only when requested and are cached by local week plus the exact facts hash.
- Disposable-DB route probes and phone renders passed without paid AI/TTS calls. Production remained at
  14 batch-3 items and zero fabricated review/usage evidence after verification.

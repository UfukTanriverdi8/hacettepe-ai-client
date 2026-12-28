# hacettepe-ai-client - Project Context

Single-page React chatbot for the Hacettepe University AI assistant: Vite, React 18, TypeScript (strict),
Tailwind CSS v4, shadcn/ui (Radix).

Longer notes, to read before changing their subject:
- `docs/stream-protocol.md`: the `/chat` stream, how an answer can end, smoothing, source bubbles
- `docs/components.md`: feedback modal, copy button, shadcn on React 18
- `docs/example-questions.md`: choosing and testing the example questions

## Git
Never add a "Co-Authored-By: Claude..." line or any other self-attribution to commit messages.

Work lands on `dev`, then a PR to `main` (the default branch). Never commit to `main` directly.
Write PR bodies to `.github/PULL_REQUEST_TEMPLATE.md`'s sections.

CI (`.github/workflows/ci.yml`) runs lint, `format:check`, typecheck, build and every `check:*` script on
Node 26 (also in `.nvmrc`). It has no secrets and reads nothing from AWS, so a green local run of the same
commands predicts a green PR. Run `npm run format` before committing.

## Architecture
```
App.tsx                         # Root: global state, layout, the empty chat (greeting, example chips, credit)
├── LoadingScreen.tsx            # Shown while /config.json is loading
├── ConfigErrorScreen.tsx        # Shown if /config.json fails to load (manual retry)
├── Header.tsx                  # Logo (during a chat) and name; new chat, settings and info buttons
│   └── SettingsMenu.tsx        # Popover: theme (system/light/dark) and UI language
├── ChatConversations.tsx       # Scrollable message list
│   └── ChatMessage.tsx         # Question pill or answer
│       ├── CitationBubbles.tsx # Numbered source bubbles, each with a HoverCard preview
│       ├── CopyButton.tsx      # Copies the answer as plain text (src/copyText.ts)
│       └── FeedbackModal.tsx   # 5-star rating and comment
├── ChatInput.tsx               # The composer: growing input, send, the /chat request and its stream
├── InfoModal.tsx               # About dialog: description, data notice, credit, source link, version
└── NewChatDialog.tsx           # Confirms clearing the chat and the session
```
`DeerMark.tsx` is the logo, an "h" drawn as a deer in a bubble. `public/favicon.svg` repeats its paths,
`favicon.ico` is rendered from that SVG, and `public/link-preview.png` (the card for shared links) shows it
in white on red: change them together.

`src/types.ts` is the source of truth for `Message`, `StreamEvent`, `AppConfig` and `Language`.

`src/statusText.ts` maps each backend status string (`app/agent/tool_specs.py`) to TR/EN text and an icon.
Messages store the raw string and are worded at render time, so a language switch re-words them. An
unmapped status shows raw. Add new backend statuses here.

`src/exampleQuestions.ts` holds the example questions. A chip fills the input without sending. Send a new
question to the deployed `/chat` before adding it.

## State
All state is prop-drilled from `App.tsx`, with `localStorage` persistence. `App` returns early for
`configError` and `!config`, so every new hook goes above those `return`s.

- `chatHistory`: the messages. Empty means the empty chat.
- `sessionId`: in `App`, not `ChatInput`, because the header's new-chat button clears it.
- `language` changes interface text only. The model answers in the language of the question.

**Settings.** `theme` and `ui-language` in `localStorage`. An inline script in `index.html` reads both
before the bundle loads, so a dark first paint never flashes white. It mirrors `useSettings.ts`: change them
together.

**Layout.** The empty chat and the conversation are one tree. Spacers around the composer carry the flex
growth and hand it to `ChatConversations` once there is a message, which slides the composer down.
`ChatInput` must never remount: it holds the in-flight stream and the loading flag.

The logo shows once: above the greeting on an empty chat, in the header during one. `useLogoFlight` moves the
header's logo between the two, measuring both on every frame because the greeting shifts during the
transition. Its `FLIGHT_MS` matches the layout transitions.

A phone held sideways has almost no spare height, and the example questions' lengths change it.
`[@media(max-height:26rem)]` tightens the empty chat there and hides the credit line. `<main>` scrolls when
an empty chat still does not fit.

**Scrolling.** `ChatConversations` follows a growing answer with a `ResizeObserver` on the message column,
not an effect on `chatHistory`: history changes without the height changing, and the reveal goes on after
the last event. It only follows while the reader is within 80px of the bottom.

**Composer.** Enter sends and Shift+Enter breaks the line. On touch screens Enter breaks the line and the
button sends. `MAX_QUESTION_LENGTH` matches the backend's limit (`ChatRequest` in its `app/models.py`), past
which it answers 422.

## API (`ChatInput.tsx`)
One backend, the FastAPI service in `../hacettepe-ai-backend`. On CloudFront it shares the SPA's origin, so
there is no CORS preflight there. The builds on `hacettepe.ai` and `huai.hacettepe.edu.tr` call CloudFront
from another origin: the backend must allow each one, and staging cannot show a CORS mistake.

### `POST {chatUrl}`
Request: `{ message, session_id? }`. The server mints `session_id` on the first question and replays the
history itself, so only the new question is sent. The client stops at 30 messages, below the server's
25-exchange replay window.

Response: NDJSON, one JSON object per line, read with `response.body.getReader()`.

| `type` | Payload | Client action |
|---|---|---|
| `session` | `session_id` | store in state and `localStorage`; sent before any model work |
| `status` | `message` (English) | store raw, shown through `describeStatus` |
| `token` | `text` | append to the answer, clear `isPlaceholder` |
| `discard` | none | drop every token so far, back to the last status |
| `sources` | `sources`, `citations` | store both; sent after the last `token`, both empty when nothing is cited |
| `done` | `timestamp?` | store as the feedback key; absent when the server's write failed, which sets `unsaved` |
| `error` | `message` | show a localized error, `console.error` the original, do not throw |

What must stay:
- `buffer = lines.pop()` holds back a partial line and `decode(value, { stream: true })` a partial UTF-8
  sequence. Chunks split both. No script covers this, so after changing the reader feed it 1-byte chunks.
- `settle()` runs once when the stream ends, cleanly or by throwing, so a message never stays on
  "Thinking...". `recoverInterrupted` does the same for a chat reloaded mid-stream.
- `discard` exists because the model sometimes narrates before a tool call. Whether to show that is open as
  #22: change neither side without settling it.
- `BACKEND_FALLBACK` matches the backend's English "I don't have information on that." word for word and
  swaps in the UI language's text. If the backend rewords it, the swap stops without an error.
- A 429 takes the question back out of the chat and returns it to the input. The backend's spend limit is a
  429 with a JSON body (`spend_cap_response` in its `app/main.py`) that `src/limitNotice.ts` reads: change
  the field names in both. A 429 without that body comes from WAF or Lambda.

`useSmoothedText` reveals streamed text at a steady rate. It tells a streamed answer from history by whether
the text was there on mount, so no flag is needed. Bubbles, feedback and copy wait for the reveal to finish,
since citation offsets index the full answer.

### `POST {feedbackUrl}`
Offered only when the message has a `timestamp`. A **404** means the answer is no longer stored, which a
retry cannot fix. Thanking the user for a rating that went nowhere is the failure to avoid.

## Credit and data notice
`src/credit.ts` holds the author's name and links and the contact address. The data notice is in
`InfoModal.tsx`, and both READMEs repeat it: change all three together. It describes what the backend stores
(`app/sessions.py`). Do not call the data anonymous, because the server logs hold IP addresses.

`README.md` and `README.tr.md` say the same thing in two languages. Edit both.

## Styling
- Tailwind v4 is configured in `src/index.css`, with no `tailwind.config.js`. It needs Safari 16.4+,
  Chrome 111+ or Firefox 128+; older browsers get broken styles.
- Colors are roles, defined in `index.css` under `:root` and `.dark`. Use the role (`bg-background`,
  `text-muted-foreground`, `bg-primary`), never a hex value. Tailwind's own palette is removed, so
  `bg-gray-800` compiles to nothing.
- Dark mode is the `.dark` class on `<html>`, never `prefers-color-scheme`, so the user's choice wins.
- IBM Plex Sans is imported in `main.tsx`. `@import`-ing it from `index.css` breaks the font files' paths,
  and the font silently falls back.
- `.markdown` styles answers. Its rules are unlayered and beat every Tailwind utility inside an answer, so
  exclude new elements by class (`.markdown a:not(.cite)`).
- Every animation respects `prefers-reduced-motion`.

## shadcn/ui
Add a component with `npx shadcn@latest add <name>`; the files in `src/components/ui/` are ours to edit.

shadcn generates for React 19. On React 18 a plain function component drops `ref`, so a generated component
used as a Radix `asChild` trigger opens its popover or tooltip off-screen. Wrap it in `React.forwardRef`,
again after `shadcn add --overwrite`, and check the dev server's console: production builds are silent.
`docs/components.md` lists the wrapped ones.

Radix behavior questions are answered fastest by `node_modules/@radix-ui/react-<name>/dist/index.mjs`.
Icons come from `lucide-react`, and from `react-icons` only for the rating stars.

## Runtime Config (`/config.json`)
API paths come from `public/config.json`, not Vite env vars. Nothing reads `VITE_*`.
```
{ "chatUrl": "/chat", "feedbackUrl": "/feedback" }
```
Staging and production serve this file as it is. The hand-copied builds need full CloudFront URLs in theirs.
A missing path makes the SPA post to `undefined`.

No API keys. The endpoints are public, protected by WAF rate limiting and an origin-verify header that
CloudFront adds.

## Dev Commands
```bash
npm run dev           # dev server; proxies /chat, /healthz and /feedback to localhost:8000
npm run build         # tsc, then the production build
npm run preview       # serve the production build
npm run lint          # must stay at zero problems
npm run format        # Prettier over src, scripts and the config files; format:check only reports
npm run typecheck
npm run check:<name>  # see Testing
```

For UI work without the backend or AWS, run `node scripts/mock-chat.mjs --port 8000` beside `npm run dev`.
With the real backend:
```bash
cd ../hacettepe-ai-backend && ORIGIN_VERIFY_SECRET= uv run uvicorn app.main:app --reload
```
The empty `ORIGIN_VERIFY_SECRET=` is required. The backend's `.env` sets the real one, and without
CloudFront's header every `/chat` would then get a 403.

`vite.config.js`, `eslint.config.js` and the scripts stay plain JavaScript; `tsconfig.json` includes only
`src`. In `eslint.config.js` the `typescript-eslint` presets come last, or the base rules override them.

`npm install` warns that esbuild's postinstall is not approved. Harmless, leave it unapproved.

## Testing
No test runner. Each `check:*` script covers logic that fails quietly, and its header says how. They import
`.ts` files through Node's type stripping (Node 22.18+), which is why `tsconfig.json` sets
`erasableSyntaxOnly`.

| `npm run check:` | Covers |
|---|---|
| `smoothing` | `useSmoothedText`'s reveal reaches the end of every answer |
| `citations` | where source bubbles land in the answer |
| `example-questions` | the pools and the random draw, not whether a question gets a good answer |
| `stream-outcome` | how a stream ends, and the repair after a reload |
| `feedback-done` | the record of rated answers |
| `limit-notice` | the spend-limit toast |
| `copy-text` | what the copy button copies |
| `release-version` | when a PR into `main` needs a version bump |
| `browser` | the built page: data notice, one question, its source, feedback and copy buttons |

`check:browser` needs a build first, and the browser once: `npx playwright install --only-shell chromium`. Its
backend is `scripts/mock-chat.mjs`, so change the mock with `src/types.ts`. A new script also goes into
`ci.yml` and `CONTRIBUTING.md`.

Anything that has to be seen (layout, animation, streaming, touch) is the `verify-ui-visually` skill. Its
`drive.mjs` screenshots the main screens at five sizes in both languages and themes. It leaves `dist/` and a
backend on `:8000` alone.

## Deploy
GitHub Actions (`.github/workflows/deploy.yml`) deploys two CloudFront sites: a push to `dev` updates staging
(`https://dbgfaw6m4zsp7.cloudfront.net`) and a merge into `main` updates production. The bucket, CloudFront
and the AWS login come from the backend repo's CDK stacks; their names are repository variables here
(`STAGING_*`, `PRODUCTION_*`).

`hacettepe.ai` and `huai.hacettepe.edu.tr`, the sites people use, are separate: Bilgi İşlem uploads those by
hand. After a release, give them a zip of `dist/` built from the released commit, with full production
CloudFront URLs in its `config.json`. Until they upload it, those users stay on the old version, and the link
preview, which `index.html` loads from `https://hacettepe.ai`, does not work.

Only `assets/` is cached for a year, since its file names carry a hash. The deploy never deletes files: a
browser with the old `index.html` open still asks for its bundle.

**Releases.** Bump `package.json`'s version in its own `chore:` commit on `dev`, then open the PR into `main`.
Three checks must pass: `check`, `deploy` (staging, for that commit) and `version`. The version shows in the
About dialog, which is how to tell what a site is running. The workflow tags `vX.Y.Z` on the merge commit,
which `dev` never contains, so list tags with `git tag --sort=-creatordate`. An issue closes only when
`Closes #N` reaches `main`, so the release PR body lists each one fixed on `dev`.

## Claude Code Hooks (`.claude/settings.json`)
- Edit and Write on `.ts`, `.tsx`, `.js` and `.jsx` files run ESLint and Prettier afterward. Changes made from
  the shell do not: run `npm run format`.
- Edits to `.env` files are blocked, so ask the user to change them. Nothing in `src/` reads one.

## Conventions
- Prettier owns layout. `src/components/ui/` is excluded, because `shadcn add` regenerates it. For blame,
  run `git config blame.ignoreRevsFile .git-blame-ignore-revs` once.
- The placeholder's cycling text (`LOADING_MESSAGES`) runs on a timer and knows only that the question was
  sent. Never add a state such as searching to it; those come from the server's `status` events. Keep such
  arrays at module level, since `useCyclingText` restarts when their identity changes.
- No `dangerouslySetInnerHTML`, no router.

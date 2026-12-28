---
name: verify-ui-visually
description: See a UI change working in a real browser. Builds the app to a scratch directory, serves it against a mock NDJSON /chat on a free port, and drives it with Playwright (clicks, touch, screenshots, comparison with the previous commit). Use for layout, animation, streaming, touch or any "does it work in the browser" claim, before saying a UI change works. Needs no AWS and no real backend.
---

The mock backend is `scripts/mock-chat.mjs`, shared with `npm run check:browser`. Everything else below lives in `.claude/skills/verify-ui-visually/scripts/`. Set `K` to that path. The lint, typecheck and `check:*` scripts say nothing about what renders, so run those separately.

## 1. Pick ports, leave the real backend alone

Mock on `:8010`, preview on `:4301` (a second build on `:4302`). Check first what holds a port: `ss -ltnp | grep ':8010 '`. `:8000` often belongs to a real backend or another project's service, so never use it or kill it. A `/chat` POST through the dev proxy lands on whatever listens there.

## 2. Build to a scratch directory

`check:browser` serves `dist/`, so build elsewhere:

```bash
export VERIFY_REPO=$PWD VERIFY_OUT=<scratch>/dist VERIFY_PORT=4301 VERIFY_BACKEND=8010
npx vite build --config $K/preview.config.mjs
```

This skips `tsc`, so run `npm run typecheck` as well.

## 3. Start the mock and the preview

```bash
node scripts/mock-chat.mjs --port 8010 --mode answer &    # modes listed in the script's header
npx vite preview --config $K/preview.config.mjs &    # same VERIFY_* variables
```

`preview` only proxies `/chat` because the config sets it again, so the same mock drives a full streamed answer. Use another mock mode to exercise the error, "tool loop ran out", 429, unsaved and broken-stream paths. A question starting with `#<mode>` (say `#cutoff hi`) uses that mode for that request only, so one mock covers every path. `POST /feedback` answers 200; a feedback comment starting with `#fail` gets 500 and `#missing` gets 404.

The proxy hides a dropped connection: when the mock destroys its socket (`cutoff`, `discard-cutoff`), the proxy leaves the browser's request open and the page waits forever. For those modes, send the page straight to the mock, which answers CORS:

```js
await page.route('**/config.json', (r) =>
  r.fulfill({ json: { chatUrl: 'http://localhost:8010/chat', feedbackUrl: '/feedback' } }))
```

**The dev server.** Run `npx vite --config $K/preview.config.mjs` in place of `vite preview` (step 2 is not needed). React's warnings, such as a dropped `ref`, show only there, so repeat the main flow on it when a component or a hook changed.

**Real answers.** Set `VERIFY_BACKEND=https://dbgfaw6m4zsp7.cloudfront.net` (staging) to see the UI with a real model's text, for example for a README screenshot. Each question costs money and is stored, so use few, and send them one at a time: of three sent together, one never finished (2026-12-28). Use a question from `src/exampleQuestions.ts` and give `ask` a `timeout` of 90000.

To prove streaming is unbuffered, run `slow` mode and read the stream with per-line timestamps. Do not put `head` in that pipe, it buffers its output:

```bash
start=$(date +%s.%N)
curl -sN -XPOST localhost:8010/chat -d '{"message":"x"}' | while read -r l; do
  printf '%5.2fs %s\n' "$(echo "$(date +%s.%N) - $start" | bc)" "${l:0:60}"; done
```

## 4. Drive it

Start with the tour. It screenshots the empty screen, the About dialog and an answer at five sizes, in both languages and themes, and reports page errors and anything that runs past the window:

```bash
node $K/drive.mjs <scratch>/tour      # add a URL for another port
```

Look at the screenshots, since the tour cannot tell whether a screen looks right. Then write a short script in the scratch directory for what your change does:

```js
import { launch } from '<repo>/.claude/skills/verify-ui-visually/scripts/browser.mjs'
import { ask, openApp } from '<repo>/.claude/skills/verify-ui-visually/scripts/drive.mjs'
const browser = await launch()
const { page, errors } = await openApp(browser, { lang: 'EN', theme: 'dark', size: 'phone' })
await ask(page, '#unsaved hi', { settled: false })      // no feedback button in this mode
```

`openApp` also takes `reducedMotion`, `scale` (2 for a sharp screenshot) and a `size` of your own. Independent checks can share one browser and run together with `Promise.all`.

`launch()` uses the repo's Playwright and its headless Chromium (`npx playwright install --only-shell chromium` once). Notes from past runs:
- Wait about 600ms after focusing a button before a screenshot. `transition-all` fades the focus ring in.
- Touch: the phone sizes have it on; use `locator.tap()`. A link opened from the sandbox ends on `chrome-error://`: the tab opened, the external host is unreachable.
- Animations: sample computed `opacity` and `transform` per frame from `requestAnimationFrame` in `page.evaluate`, started before the click, and repeat with `reducedMotion: true`.
- Wait for the right thing. A feedback pill from an earlier answer already exists, so waiting on "the last pill" captures a later question too early.
- The `sideways` size finds what others miss: at 375px tall there is little room to spare on the empty screen.

## 5. Compare against the previous commit (visual parity)

```bash
git worktree add <scratch>/base HEAD~1 && (cd <scratch>/base && npm ci)
```

Build it with `VERIFY_REPO=<scratch>/base VERIFY_OUT=<scratch>/dist-base VERIFY_PORT=4302`, preview both on their own ports against the same mock, and screenshot the same states in each.

## 6. Clean up, and report what was exercised

```bash
sh $K/stop-port.sh 8010 4301 4302      # only ports this run started
git worktree remove --force <scratch>/base
```

Say what ran against the mock and what was not exercised: the real backend, the deployed site, other browsers. The mock sends a scripted stream, not the real pacing or the real sources.

// Opens the app the way a check needs it: language, theme, size and touch set before the first
// paint, and everything the page complains about collected in one list.
//
//     import { launch } from '<this folder>/browser.mjs'
//     import { ask, openApp } from '<this folder>/drive.mjs'
//     const browser = await launch()
//     const { page, errors } = await openApp(browser, { lang: 'EN', theme: 'dark', size: 'phone' })
//     await ask(page, 'hello')
//     await page.screenshot({ path: '<scratch>/answer.png' })
//     console.log(errors)
//
// Run on its own, it screenshots the empty screen, the About dialog and an answer at every size, in both languages and
// themes, and reports page errors and anything wider or taller than the window:
//
//     node drive.mjs <output folder> [url]

import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { launch } from './browser.mjs'

export const SIZES = {
    desktop: { width: 1120, height: 720 },
    phone: { width: 390, height: 844, touch: true },
    // A common Android width, and less with the display size turned up.
    narrow: { width: 350, height: 760, touch: true },
    small: { width: 320, height: 568, touch: true },
    sideways: { width: 667, height: 375, touch: true },
}

export async function openApp(browser, options = {}) {
    const { url = 'http://localhost:4301', lang = 'TR', theme = 'light', size = 'desktop' } = options
    const { reducedMotion = false, scale = 1 } = options
    const { width, height, touch = false } = typeof size === 'string' ? SIZES[size] : size
    const context = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: scale,
        hasTouch: touch,
        isMobile: touch,
        reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
        // Without these the copy button fails here and works for users.
        permissions: ['clipboard-read', 'clipboard-write'],
    })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
        if (['error', 'warning'].includes(message.type())) errors.push(message.text())
    })
    await page.addInitScript(
        ([lang, theme]) => {
            localStorage.setItem('ui-language', lang)
            localStorage.setItem('theme', theme)
            // The example questions are drawn at random and their lengths change the layout, so every
            // run draws the same ones.
            Math.random = () => 0.5
        },
        [lang, theme],
    )
    await page.goto(url)
    await page.locator('#chat-input').waitFor()
    // The example questions fade in one after another.
    await page.waitForTimeout(reducedMotion ? 100 : 1000)
    return { page, errors }
}

/** Sends a question. With `settled`, also waits for that answer's feedback button. */
export async function ask(page, text, { settled = true, timeout = 15_000 } = {}) {
    const pills = page.getByRole('button', { name: /^(Give feedback|Geri bildirimde bulun)$/ })
    const before = await pills.count()
    await page.locator('#chat-input').fill(text)
    await page.locator('form button[type=submit]').click()
    if (settled) await pills.nth(before).waitFor({ timeout })
}

/** How far the page runs past the window, in pixels. Both should be 0. */
export const overflow = (page) =>
    page.evaluate(() => {
        const { scrollWidth, scrollHeight } = document.documentElement
        // The empty chat scrolls inside <main> when it does not fit, which leaves the page itself unchanged.
        const main = document.querySelector('main')
        const inner = main ? main.scrollHeight - main.clientHeight : 0
        return { x: Math.max(0, scrollWidth - innerWidth), y: Math.max(0, scrollHeight - innerHeight, inner) }
    })

async function tour(out, url) {
    mkdirSync(out, { recursive: true })
    const browser = await launch()
    let problems = 0
    const visit = async (size, lang, theme) => {
        const name = `${size}-${lang.toLowerCase()}-${theme}`
        const { page, errors } = await openApp(browser, { url, size, lang, theme })
        const past = []
        for (const step of ['empty', 'about', 'answer']) {
            if (step === 'about') {
                await page.getByRole('button', { name: /^(Your data|Verileriniz)$/ }).click()
                await page.waitForTimeout(400)
            }
            if (step === 'answer') {
                await page.keyboard.press('Escape')
                await page.getByRole('dialog').waitFor({ state: 'hidden' })
                await ask(page, 'deneme')
                await page.waitForTimeout(600)
            }
            await page.screenshot({ path: `${out}/${name}-${step}.png` })
            const { x, y } = await overflow(page)
            if (x || y) past.push(`${step} runs ${x}px wide and ${y}px tall past the window`)
        }
        const found = [...errors, ...past]
        problems += found.length
        console.log(`${name}: ${found.length ? found.join('; ') : 'ok'}`)
        await page.context().close()
    }
    try {
        // One size at a time, its four variants together, which keeps the timings steady.
        for (const size of Object.keys(SIZES)) {
            await Promise.all(
                ['TR', 'EN'].flatMap((lang) => ['light', 'dark'].map((theme) => visit(size, lang, theme))),
            )
        }
    } finally {
        await browser.close()
    }
    process.exitCode = problems ? 1 : 0
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    const [out, url] = process.argv.slice(2)
    if (!out) {
        console.error('usage: node drive.mjs <output folder> [url]')
        process.exit(2)
    }
    await tour(out, url)
}

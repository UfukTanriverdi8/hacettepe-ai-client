// Opens the built site in headless Chromium, opens the data notice, asks one question, and checks
// that the answer, its source, the feedback button and the copy button work without page errors.
//
//     npm run build && npm run check:browser
//
// The backend is scripts/mock-chat.mjs, so a run costs nothing and gives the same result every
// time. For the same reason it cannot notice the real backend changing its events.

import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { preview } from 'vite'

const MOCK_PORT = 8931
const SITE_PORT = 4931
const mockUrl = `http://localhost:${MOCK_PORT}`

const mock = spawn(process.execPath, ['scripts/mock-chat.mjs', '--port', String(MOCK_PORT)], {
    stdio: ['ignore', 'pipe', 'inherit'],
})
const errors = []
let server
let browser

try {
    // Its first line says it is listening. An exit before that means the port is taken.
    await Promise.race([
        once(mock.stdout, 'data'),
        once(mock, 'exit').then(() => assert.fail('the mock backend did not start')),
    ])
    mock.stdout.resume()

    server = await preview({
        preview: { port: SITE_PORT, strictPort: true, proxy: { '/chat': mockUrl, '/feedback': mockUrl } },
    })
    browser = await chromium.launch()
    const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] })
    const page = await context.newPage()
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
    await page.addInitScript(() => localStorage.setItem('ui-language', 'EN'))

    await page.goto(`http://localhost:${SITE_PORT}`)
    await page.getByRole('button', { name: 'Your data' }).click()
    await page.getByRole('dialog').getByText('stored temporarily').waitFor()
    await page.keyboard.press('Escape')
    await page.getByRole('dialog').waitFor({ state: 'hidden' })

    await page.locator('#chat-input').fill('deneme')
    await page.getByRole('button', { name: 'Send' }).click()
    // The mock's last paragraph, then the two things only a finished answer shows.
    await page.getByText('İkinci paragraf, bir kaynağa dayanıyor.').waitFor()
    await page.locator('a.cite').waitFor()
    await page.getByRole('button', { name: 'Give feedback' }).waitFor()
    await page.getByRole('button', { name: 'Copy', exact: true }).click()
    await page.getByRole('button', { name: 'Copied' }).waitFor()
    assert.equal(
        await page.evaluate(() => navigator.clipboard.readText()),
        'Tamam, bu bir deneme yanıtıdır.\n\nİkinci paragraf, bir kaynağa dayanıyor.',
    )

    assert.deepEqual(errors, [], 'the page logged errors')
    console.log('browser: ok')
} catch (error) {
    // A blank page shows up as a timeout, and the reason is in what the page logged.
    if (errors.length) console.error('page errors:', errors)
    throw error
} finally {
    await browser?.close()
    await server?.close()
    mock.kill()
}

// Checks src/limitNotice.ts: reading the backend's spend-limit 429 body, and the toast text it
// produces. No DOM and no React.
//
//     node scripts/check-limit-notice.mjs
//
// A wrong rule here fails quietly: a WAF 429 with no body shows the spend-limit text, or a spend
// limit shows the generic "wait a few minutes", and both still look like a plausible toast.

import assert from 'node:assert/strict'
// A .ts import, run under Node's built-in type stripping (Node 22.18+ / 23.6+).
import { limitNoticeText, parseSpendLimit } from '../src/limitNotice.ts'

// parseSpendLimit: only the backend's own body counts.
assert.deepEqual(parseSpendLimit({ error: 'spend_limit', scope: 'hour', retry_after: 1500, message: 'x' }), {
    scope: 'hour',
    retryAfter: 1500,
})
assert.deepEqual(parseSpendLimit({ error: 'spend_limit', scope: 'day', retry_after: 0 }), {
    scope: 'day',
    retryAfter: 0,
})
// WAF's block has no body, so response.json() fails and the caller passes null.
assert.equal(parseSpendLimit(null), null)
assert.equal(parseSpendLimit(undefined), null)
assert.equal(parseSpendLimit('Too Many Requests'), null)
// Lambda's concurrency throttle answers with its own message body.
assert.equal(parseSpendLimit({ message: 'Rate Exceeded.' }), null)
// A spend_limit body that is missing or wrong in any field is not trusted.
assert.equal(parseSpendLimit({ error: 'spend_check_failed', scope: 'hour', retry_after: 5 }), null)
assert.equal(parseSpendLimit({ error: 'spend_limit', scope: 'week', retry_after: 5 }), null)
assert.equal(parseSpendLimit({ error: 'spend_limit', scope: 'hour' }), null)
assert.equal(parseSpendLimit({ error: 'spend_limit', scope: 'hour', retry_after: '60' }), null)
assert.equal(parseSpendLimit({ error: 'spend_limit', scope: 'hour', retry_after: -1 }), null)
assert.equal(parseSpendLimit({ error: 'spend_limit', scope: 'hour', retry_after: Infinity }), null)

// limitNoticeText: the wait is rounded up and never reads zero.
const hour = (retryAfter) => ({ scope: 'hour', retryAfter })
const day = (retryAfter) => ({ scope: 'day', retryAfter })
assert.equal(
    limitNoticeText(hour(1500), 'TR'),
    'Saatlik kullanım sınırına ulaşıldı. Yaklaşık 25 dakika sonra tekrar deneyin.',
)
assert.equal(
    limitNoticeText(hour(1501), 'EN'),
    'The hourly usage limit has been reached. Try again in about 26 minutes.',
)
// A few seconds left still says one minute, singular in English.
assert.equal(
    limitNoticeText(hour(5), 'EN'),
    'The hourly usage limit has been reached. Try again in about 1 minute.',
)
assert.equal(
    limitNoticeText(day(12 * 3600), 'TR'),
    'Günlük kullanım sınırına ulaşıldı. Yaklaşık 12 saat sonra tekrar deneyin.',
)
assert.equal(
    limitNoticeText(day(3601), 'EN'),
    'The daily usage limit has been reached. Try again in about 2 hours.',
)
assert.equal(
    limitNoticeText(day(1), 'EN'),
    'The daily usage limit has been reached. Try again in about 1 hour.',
)

console.log('limit notice: ok')

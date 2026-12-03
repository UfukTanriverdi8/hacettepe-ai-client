// The notice for the backend's spend limit: an HTTP 429 whose JSON body names the limit that was
// reached and how long until it rolls over (hacettepe-ai-backend, app/main.py spend_cap_response):
//
//     { "error": "spend_limit", "scope": "hour" | "day", "retry_after": <seconds>, "message": ... }
//
// WAF's ChatRateLimit and Lambda's concurrency cap also answer 429, with no such body, so a body
// that does not match is not a spend limit and the caller falls back to the generic rate-limit
// toast. Pure functions with no DOM, checked by scripts/check-limit-notice.mjs.

import type { Language } from './types'

export type LimitScope = 'hour' | 'day'

export interface SpendLimit {
    scope: LimitScope
    retryAfter: number
}

/** The limit named by a 429 body, or null when the body is anything else. */
export function parseSpendLimit(body: unknown): SpendLimit | null {
    if (typeof body !== 'object' || body === null) return null
    const { error, scope, retry_after: retryAfter } = body as Record<string, unknown>
    if (error !== 'spend_limit') return null
    if (scope !== 'hour' && scope !== 'day') return null
    if (typeof retryAfter !== 'number' || !Number.isFinite(retryAfter) || retryAfter < 0) return null
    return { scope, retryAfter }
}

/**
 * The toast text for a reached limit, in the interface language. Rounded up, so a student who
 * waits as long as it says does not come back a few seconds too early. A day limit rolls over
 * at 03:00 Istanbul time, and the wait is given in hours rather than as a clock time so it
 * reads the same wherever the browser is.
 */
export function limitNoticeText(limit: SpendLimit, language: Language): string {
    if (limit.scope === 'hour') {
        const minutes = Math.max(1, Math.ceil(limit.retryAfter / 60))
        return language === 'TR'
            ? `Saatlik kullanım sınırına ulaşıldı. Yaklaşık ${minutes} dakika sonra tekrar deneyin.`
            : `The hourly usage limit has been reached. Try again in about ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`
    }
    const hours = Math.max(1, Math.ceil(limit.retryAfter / 3600))
    return language === 'TR'
        ? `Günlük kullanım sınırına ulaşıldı. Yaklaşık ${hours} saat sonra tekrar deneyin.`
        : `The daily usage limit has been reached. Try again in about ${hours} ${hours === 1 ? 'hour' : 'hours'}.`
}

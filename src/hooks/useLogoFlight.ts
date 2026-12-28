import { useLayoutEffect, useRef, useState } from 'react'

// The length of App's own layout transitions, so the logo lands as the composer does.
const FLIGHT_MS = 500

const easeOut = (t: number) => 1 - (1 - t) ** 3

/**
 * Moves the header's logo between its place there and the larger one above the greeting when a chat
 * starts or is cleared.
 *
 * Both places are in the layout the whole time. The logo that moves is the header's, and each frame
 * places it between the two spots as they are at that moment, because the greeting's spot shifts
 * while the page rearranges itself. `docked` says which logo to show: false only when the greeting's
 * own logo should be visible.
 */
export function useLogoFlight(hasChat: boolean) {
    const homeRef = useRef<HTMLSpanElement>(null)
    // The header's spot never moves; the logo inside it does.
    const headerRef = useRef<HTMLSpanElement>(null)
    const logoRef = useRef<HTMLSpanElement>(null)
    const [flying, setFlying] = useState(false)
    const shownFor = useRef(hasChat)
    // 0 in the header, 1 above the greeting. Kept between flights, so one that is interrupted (a 429
    // takes the first question back) turns around from where the logo is.
    const position = useRef(hasChat ? 0 : 1)

    useLayoutEffect(() => {
        // Loading a saved chat is not a move, and neither is StrictMode's second run.
        if (shownFor.current === hasChat) return
        shownFor.current = hasChat

        const target = hasChat ? 0 : 1
        const home = homeRef.current
        const header = headerRef.current
        const logo = logoRef.current
        if (!home || !header || !logo) return

        const place = () => {
            const from = header.getBoundingClientRect()
            const to = home.getBoundingClientRect()
            const p = position.current
            const scale = 1 + (to.width / logo.offsetWidth - 1) * p
            logo.style.transform = p
                ? `translate(${(to.left - from.left) * p}px, ${(to.top - from.top) * p}px) scale(${scale})`
                : ''
        }

        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
            position.current = target
            place()
            setFlying(false)
            return
        }

        const start = position.current
        let startedAt: number | undefined
        let frame = 0
        const step = (now: number) => {
            startedAt ??= now
            const t = Math.min((now - startedAt) / FLIGHT_MS, 1)
            position.current = start + (target - start) * easeOut(t)
            place()
            if (t < 1) frame = requestAnimationFrame(step)
            else setFlying(false)
        }
        setFlying(true)
        place()
        frame = requestAnimationFrame(step)
        return () => cancelAnimationFrame(frame)
    }, [hasChat])

    return { homeRef, headerRef, logoRef, docked: hasChat || flying }
}

// Answers are Markdown, and most copied answers land in a chat app that would show the marks as
// typed. This keeps what reads well as plain text (dashes, numbers, link addresses) and drops the rest.
// scripts/check-copy-text.mjs covers it.

// Private-use characters around an index into `kept`, so text set aside is safe from later steps.
const OPEN = '\uE000'
const CLOSE = '\uE001'
const KEPT = /\uE000(\d+)\uE001/g

function stripInline(text: string): string {
    const kept: string[] = []
    const keep = (value: string) => `${OPEN}${kept.push(value) - 1}${CLOSE}`
    const restore = (value: string): string => value.replace(KEPT, (_, i: string) => restore(kept[Number(i)]))

    return restore(
        text
            .replace(/(`+)(.+?)\1(?!`)/g, (_, _ticks, code: string) => keep(code.trim()))
            .replace(/\\([!-/:-@[-`{-~])/g, (_, char: string) => keep(char))
            .replace(/<(https?:\/\/[^\s>]+)>/g, (_, url: string) => keep(url))
            // One level of parentheses inside the address, as in .../Ders_(2026).
            .replace(
                /(!?)\[([^\]]*)\]\(([^()\s]*(?:\([^()\s]*\)[^()\s]*)*)(?:\s+"[^"]*")?\)/g,
                (_, image: string, label: string, url: string) => {
                    if (image) return label
                    return label === url || !label ? keep(url) : label + keep(` (${url})`)
                },
            )
            .replace(/https?:\/\/[^\s\uE000*]+/g, (url) => keep(url))
            .replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, '$1')
            .replace(/\*(?=\S)([^*]+?)(?<=\S)\*/g, '$1')
            .replace(/~~(?=\S)(.+?)(?<=\S)~~/g, '$1')
            // Underscores inside a word, as in a file name, are not emphasis.
            .replace(/(?<![\p{L}\p{N}_])(__?)(?=\S)(.+?)(?<=\S)\1(?![\p{L}\p{N}_])/gu, '$2'),
    )
}

function stripLine(line: string): string | null {
    const text = line.replace(/^\s*(?:>\s?)+/, '').trimEnd()
    // The |---|---| row under a table's header, and a horizontal rule.
    if (/^\s*(\|\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\||:?-+:?\s*(\|\s*:?-+:?\s*)+)$/.test(text)) return null
    if (/^\s*([-*_])(\s*\1){2,}$/.test(text)) return ''
    if (/^\s*\|.*\|$/.test(text)) {
        return stripInline(text.trim().slice(1, -1).trim())
    }
    return stripInline(
        text
            .replace(/^\s{0,3}#{1,6}\s+(.*?)(?:\s+#+)?$/, '$1')
            .replace(/^(\s*)[*+](\s+)/, '$1-$2')
            // A hard line break written as a trailing backslash.
            .replace(/\\$/, ''),
    )
}

export function toPlainText(markdown: string): string {
    const lines: string[] = []
    let inFence = false
    for (const line of markdown.split('\n')) {
        if (/^\s*(```|~~~)/.test(line)) {
            inFence = !inFence
            continue
        }
        const text = inFence ? line : stripLine(line)
        if (text !== null) lines.push(text)
    }
    return lines
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
}

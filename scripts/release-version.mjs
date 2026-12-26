// Fails a pull request into main that would ship new code under an already released version.
//
//     node scripts/release-version.mjs origin/main
//
// .github/workflows/version.yml runs it; scripts/check-release-version.mjs checks the rule.

import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

// What ends up in the built page, besides the runtime dependencies.
const SHIPPED_FOLDERS = ['src/', 'public/']
const SHIPPED_FILES = new Set(['index.html', 'vite.config.js'])

export function needsBump({ changed, baseDeps, headDeps, version, tags }) {
    const shipped =
        changed.some((path) => SHIPPED_FOLDERS.some((f) => path.startsWith(f)) || SHIPPED_FILES.has(path)) ||
        JSON.stringify(baseDeps) !== JSON.stringify(headDeps)
    return shipped && tags.includes(`v${version}`)
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf-8' })

function main(baseRef) {
    const base = git('merge-base', baseRef, 'HEAD').trim()
    const head = JSON.parse(readFileSync('package.json', 'utf-8'))
    const result = needsBump({
        changed: git('diff', '--name-only', base, 'HEAD').split('\n').filter(Boolean),
        baseDeps: JSON.parse(git('show', `${base}:package.json`)).dependencies,
        headDeps: head.dependencies,
        version: head.version,
        tags: git('tag', '--list', 'v*').split('\n').filter(Boolean),
    })
    if (result) {
        console.error(`v${head.version} is already released; bump the version in package.json`)
        process.exit(1)
    }
    console.log(`version ${head.version} is fine for this change`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    main(process.argv[2] ?? 'origin/main')
}

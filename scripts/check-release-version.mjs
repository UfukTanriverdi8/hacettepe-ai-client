// Checks scripts/release-version.mjs: when a pull request into main must bump the version.
//
//     node scripts/check-release-version.mjs
//
// A wrong rule here fails quietly in one direction: new code ships under a released version,
// and the About dialog names two different builds the same.

import assert from 'node:assert/strict'
import { needsBump } from './release-version.mjs'

const released = {
    version: '3.4.2',
    tags: ['v3.4.2'],
    baseDeps: { react: '^19' },
    headDeps: { react: '^19' },
}

assert.equal(needsBump({ ...released, changed: ['src/App.tsx'] }), true)
assert.equal(needsBump({ ...released, changed: ['public/config.json'] }), true)
assert.equal(needsBump({ ...released, changed: ['index.html'] }), true)
assert.equal(needsBump({ ...released, changed: ['vite.config.js'] }), true)
// A runtime dependency ships in the bundle.
assert.equal(needsBump({ ...released, changed: ['package.json'], headDeps: { react: '^20' } }), true)
// Documentation and development tools do not.
assert.equal(needsBump({ ...released, changed: ['README.md', 'docs/x.md'] }), false)
assert.equal(needsBump({ ...released, changed: ['package.json', 'package-lock.json'] }), false)
assert.equal(
    needsBump({ ...released, changed: ['.github/workflows/deploy.yml', 'scripts/check-x.mjs'] }),
    false,
)
// Already bumped.
assert.equal(needsBump({ ...released, version: '3.4.3', changed: ['src/App.tsx'] }), false)

console.log('release version: ok')

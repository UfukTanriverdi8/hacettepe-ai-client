// A scratch Vite config for building and previewing this app against the mock backend, so that
// `dist/` (which `check:browser` serves) and the real backend's port are both left alone.
//
//     VERIFY_REPO=<checkout> VERIFY_OUT=<dir> VERIFY_PORT=4301 VERIFY_BACKEND=8010 \
//       npx vite build --config preview.config.mjs
//     (same variables) npx vite preview --config preview.config.mjs
//     (same variables) npx vite --config preview.config.mjs      # the dev server instead
//
// VERIFY_BACKEND is a port on this machine, or a full URL such as the staging site.
//
// VERIFY_REPO is the checkout to build, which is a worktree when comparing against an older commit.
// `vite preview` does not inherit `server.proxy` unless it is set again here, so it is.

import { pathToFileURL } from 'node:url'
import path from 'node:path'

const repo = path.resolve(process.env.VERIFY_REPO ?? process.cwd())
const { default: base } = await import(pathToFileURL(path.join(repo, 'vite.config.js')).href)
const target = process.env.VERIFY_BACKEND ?? '8010'
const backend = {
    target: /^\d+$/.test(target) ? `http://localhost:${target}` : target,
    // CloudFront picks the site by the Host header.
    changeOrigin: true,
}
const server = {
    port: Number(process.env.VERIFY_PORT ?? 4301),
    strictPort: true,
    proxy: { '/chat': backend, '/healthz': backend, '/feedback': backend },
}

export default {
    ...base,
    root: repo,
    build: {
        outDir: path.resolve(process.env.VERIFY_OUT ?? path.join(repo, 'node_modules/.verify-dist')),
        emptyOutDir: true,
    },
    // Apart from `npm run dev`'s own cache, which may be in use.
    cacheDir: path.join(repo, 'node_modules/.verify-vite'),
    server,
    preview: server,
}

// Launches the headless Chromium that belongs to the repo's Playwright, so a driving script in a
// scratch directory does not have to resolve the package itself.
//
//     import { launch } from '<this file>'
//     const browser = await launch()

import { chromium } from 'playwright'

export const launch = (options = {}) => chromium.launch(options)

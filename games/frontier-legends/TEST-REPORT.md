# v0.4.2 test report

## Local release checks

| Gate | Result |
| --- | --- |
| Dependency installation | Passed using npm ci and the pinned lockfile |
| TypeScript and ESLint | Passed |
| Vitest | 7 passed |
| Vite production build | Passed with the GitHub Pages base path |
| Playwright | 8 passed in Chromium-based Microsoft Edge on Windows |
| Layout and screenshots | 1920 × 1080, 2560 × 1440, 3440 × 1440, 390 × 844 and 768 × 1024. No horizontal overflow in the map or contract view. |
| Additional emulated touch check | Passed portrait choice, reload, pinch zoom, starting the tracked job and exporting a save for restoration in a fresh browser context |
| Repository scope | Changes confined to the Frontier Legends directory. Previous release preserved at `cb43f0ef9f517c40a5a6cea2c7a798aa2c49390e`. |

Browser checks cover character creation and reload, the PixiJS canvas, navigation windows, landmark search and zoom, travel and work, offline rewards exactly once, legacy record migration, trading-post services, equipping, quest claims, second-tab reads and runtime errors during the primary game flow. The new scenario trains Trading, finds nearby work, completes a dispatch, funds a freight scale and checks its completion after reload.

Simulation checks cover the eight chapters and repeat reward claims, every contract's trade mapping, training limits, accepted wages, local construction costs, elapsed time, travel and job settlement, refunds, legacy job rewards and invalid inputs.

Visual inspection led to a wider opening view and a wider filter on phones. A regression check prompted a fix to suggest work near the settler in the skill list. All five sizes were inspected again. Phone and tablet sizes were emulated. Physical devices and Safari remain unverified.

## Deployment

The [release workflow](https://github.com/imicodes/imicodes.github.io/actions/workflows/frontier-legends.yml) checks the committed Pages assets against a clean Linux build and runs the same browser suite in Chromium. After a merge the live job waits for the expected production bundle and tests character creation and persistence on the public site.

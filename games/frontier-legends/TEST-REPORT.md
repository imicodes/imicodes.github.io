# v0.4.0 test report

| Gate | Result |
| --- | --- |
| Dependency installation | Passed with pinned direct dependencies and lockfile |
| TypeScript and ESLint | Passed |
| Vitest | 4 passed |
| Vite production build | Passed with the GitHub Pages base path |
| Playwright | 7 passed in Chromium-based Microsoft Edge on Windows |
| Layout and screenshots | 1920 × 1080, 2560 × 1440, 3440 × 1440, 390 × 844 and 768 × 1024. No horizontal overflow at those sizes. |
| Repository scope | Baseline backed up at `07cd67a836a4c28e1560a349fa0d0e1e52402b07`. All tracked changes are under the game directory and the dedicated workflow. |

Browser checks cover character creation and reload, the PixiJS canvas, navigation windows, map landmarks and zoom, travel and work, offline rewards exactly once, legacy record migration, trading-post services, equipping, quest claims, second-tab reads and asset errors during the primary game flow. Unit checks cover queue settlement, refund consistency, legacy job rewards and invalid inputs.

Desktop and mobile screenshots were checked visually. Desktop camera bounds were adjusted to keep the terrain in view. Phone and tablet dimensions were emulated. Physical-device gesture testing and Safari remain open.

The live URL was serving v0.3.3 at baseline. The workflow verifies build parity and has a post-publication smoke check that waits for the expected bundle, opens the map and round-trips a fresh settler.

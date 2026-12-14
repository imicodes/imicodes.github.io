# v0.4.4 test report

## Local release checks

| Gate | Result |
| --- | --- |
| Dependency installation | Passed using npm ci and the pinned lockfile |
| TypeScript and ESLint | Passed |
| Vitest | 7 passed |
| Vite production build | Passed with the GitHub Pages base path |
| Playwright | 12 passed in Chromium-based Microsoft Edge on Windows |
| Layout and screenshots | 1920 × 1080, 2560 × 1440, 3440 × 1440, 390 × 844 and 768 × 1024. No horizontal overflow in the map or contract view. |
| Touch coverage | Playwright emulates a 390 × 844 touch device to open a job, dismiss the wheel, find an edge landmark and confirm travel. |
| Repository scope | Changes confined to the Frontier Legends directory. Previous release preserved at `548776048639b61430988f4abd23f64d003fff04`. |

Browser checks cover character creation and reload, the PixiJS canvas, navigation windows, landmark search and zoom, travel and work, offline rewards exactly once, legacy record migration, trading-post services, equipping, quest claims, second-tab reads and runtime errors during the primary game flow. A dispatch scenario trains Trading, finds nearby work, completes a dispatch, funds a freight scale and checks its completion after reload.

Simulation checks cover the eight chapters and repeat reward claims, every contract's trade mapping, training limits, accepted wages, local construction costs, elapsed time, travel and job settlement, refunds, legacy job rewards and invalid inputs.

Wheel tests cover previewing without starting work, changing duration, keyboard selection, closing, visiting town, travel confirmation and the bounds of all six buttons. The layout checks cover a tracked job and its confirmation button, the empty bag and a missing coat's shop information. Separate inventory checks use an imported test settler to inspect packed goods, drag a coat in both directions, check XP bonuses, sort and filter, sell ore, reload and equip and remove a mount on a touch screen. Screenshot review led to extra space between the phone preview and toolbar. The camera now adjusts to keep the actual starting settlement inside the wheel on all five screens. Phone and tablet sizes were emulated. Physical devices and Safari remain unverified.

## Deployment

The [release workflow](https://github.com/imicodes/imicodes.github.io/actions/workflows/frontier-legends.yml) checks the committed Pages assets against a clean Linux build and runs the same browser suite in Chromium. After a merge the live job waits for the expected production bundle and tests character creation and persistence on the public site. It opens a location wheel and verifies that previewing a contract leaves the itinerary clear. It then opens the Satchel and checks the portrait, five equipment slots and the missing coat's details.

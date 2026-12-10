# Frontier test report

## Reproduce

Run the Node regressions from the Frontier directory with Node 24.

```text
node --test qa/*.test.mjs
```

Run the Playwright suite with Playwright and Chromium installed. The optional FRONTIER_PLAYWRIGHT environment variable points to an existing Playwright package. FRONTIER_BROWSER points to a Chromium or Edge executable. FRONTIER_MATRIX=1 runs every viewport. FRONTIER_JOURNEYS=1 enables the deeper desktop and mobile checks. FRONTIER_SCREENSHOTS can designate an output directory.

```text
node qa/browser-smoke.cjs
```

The suite starts a loopback HTTP server at a random port and gives each case its own browser context. The game is served at its normal repository path, including the existing shared config dependency. Gameplay journeys use isolated fixtures for starting stock and short simulation clocks. No production player is used.

## Results

- Baseline v0.6.25: 13 Node passes and eight workspaces opened at 390 and 1366 pixels.
- Candidate: 31 Node passes, zero failures. Coverage includes ore-hold allocation, transfer bounds, fitting validation, vessel roster conservation, manufacturing dependencies, offline production and mining, market round trips, notifications, financial and facility records, route calculation, skill forecasts and save revision rules.
- Playwright Edge responsive matrix: 360×780, 390×844, 430×932, 768×1024, 1024×768, 1366×768, 1920×1080, 2560×1440 and 3440×1440. Twelve management workspaces and reload per profile. No page exceptions, required local HTTP errors, horizontal page overflow or eager renderer, Three.js or GLB requests in those passes.
- Playwright Edge journeys at 390 and 1366 pixels: contextual item and market actions; notifications; cargo transfer conservation; fitting preset equip, removal and apply; actual market trades and accounting; refinery conversion; production reservations across reload; training; tracked objective; tactical report across reload; manual mining with deposit-to-cargo conservation; named vessel boarding and ownership conservation; legacy guest migration preserving credits, cargo and skill levels across reloads.
- Firebase Web SDK against a local Firestore emulator with owner-only fixture rules: desktop and emulated Pixel 7, two sessions, denied cross-user read, conflicting update while offline, reconnection, latest accepted revision and a local recovery copy. Authentication was stubbed against the isolated demo project. Production authentication and deployed rules were not part of the test.

## Limits

No physical mobile device, Safari or Firefox was used. There is no measured FPS improvement or memory claim. The measurable graphics result is zero eager renderer and GLB requests across the nine management profiles. Remaining journey and release requirements are listed in V0.6.44-ACCEPTANCE.md.

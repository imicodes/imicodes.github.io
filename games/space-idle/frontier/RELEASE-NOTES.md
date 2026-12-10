## v0.6.13 — Dedicated station interiors

- Dock into the main hangar, then visit distinct rooms for fitting, manufacturing, refining, research, invention, market trading, logistics, fleet command and quarters.
- Each room has its own layout and camera framing. Existing station controls and inventory remain available in their service panels.

# Frontier release notes

## v0.6.12 — Ship viewer and Frontier Next

- Inspect hulls from Fitting, Manufacturing, the Market quote, or Hangar using the same interactive 3D viewer and the existing renderer.
- Try the scene-first Frontier Next interface and switch back to the Classic Frontier layout from the header. The choice is saved locally.

## v0.6.11 — Enclosed station hangar

- Docking selects a separate station scene on the existing renderer. The main hangar has a sealed industrial shell, docking platform, cargo props, and an overhead crane.
- The camera orbits the active hull with limits for standard and capital ships. Manual mode, reset, zoom and reduced motion use the existing controls.

## v6.0.0-preview.2 — account save candidate

- Guest and signed-in saves now use separate browser profiles. Existing account-linked local saves migrate only to their matching UID. Starting a new account offers a local guest copy only after you choose it.
- Devices upload only against their saved Firestore revision. Clean devices can pick up a newer revision. If two devices make different changes, the accepted cloud save remains authoritative and the other device keeps a downloadable local recovery copy.
- Reconnecting retries sync. A cached account can keep playing during an interruption. A missing or lower remote revision cannot overwrite a newer local profile.
- The existing Firebase project, collection, and transaction payload are retained.

Thirteen automated regression tests passed. Desktop Edge and Pixel 7 emulation passed account-switch and recovery checks with a shared fixture, and passed a two-device offline/reconnect conflict using the real Firebase Web SDK and local Firestore emulator.

This candidate requires a signed-in production check on a disposable account before deployment. The checked-in Firestore rules cover the dashboard backup path. The deployed rules for Frontier's collection have not been verified from this checkout.

## v6.0.0-preview.1

First versioned Galactic Civilisation preview, focused on offline production and local save lifecycle.

- A direct manufacturing job now blocks queued production until its saved completion time, even when it finishes while the game is closed.
- Sequential jobs catch up from their saved deadlines and consume reserved inputs only once. Catch-up yields after 256 production steps per pass. Cancelling the first active order starts the next one from cancellation time.
- Auto-mining catches up from its saved cycle deadline, stops at cargo capacity, and credits each completed cycle once. Manual mining completes one cycle.
- Frontier flushes its local save when the page is hidden or leaves the browser, while respecting an in-progress account switch.
- The game header shows this build version. The main menu links to these notes and the historical changelog.

Nine automated checks passed. Desktop Edge and emulated Pixel 7 verified legacy save reloads, factory ordering, reservations, offline mining and repeated reloads. Browser lifecycle-event tests also verified local flushes when hiding and leaving the page.

The existing save key, queue format, economy, and Firebase paths remain compatible. Account-scoped saves, authenticated concurrency tests, and the other V6.0 offline systems remain open. Progress is tracked in [V6-ACCEPTANCE.md](V6-ACCEPTANCE.md).

Future releases receive a unique build version, their own section here, and an entry in the [changelog](CHANGELOG.md).

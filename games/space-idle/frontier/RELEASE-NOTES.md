# Frontier release notes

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

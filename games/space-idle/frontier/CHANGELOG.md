# Frontier changelog

## v6.0.0-preview.2 candidate

- Added account-scoped browser saves, explicit guest import, revision-based sync, and downloadable conflict backups.
- Changed account switching to replace the active save instead of merging fields.

## v6.0.0-preview.1

- Fixed offline scheduling across direct and queued manufacturing. Bounded queue and auto-mining catch-up, enforced cargo capacity, and flushed local progress when leaving or hiding the page.
- Added a versioned release-notes page and a V6 acceptance roadmap.

## Ambient camera tour

- Added distinct framing for the station, planet and asteroid belt, with a wider planet shot on portrait screens.
- Show the active view during the automatic tour. Time spent in hidden tabs does not advance the tour. Reduced motion keeps the selected view stationary.
- Added matching subject views to the Canvas 2D fallback.

## Combat feedback update

- Added a battle debrief with outcome, bounty or repair cost, and direct recovery from the defeated ship’s wreck.
- Kept the final shot and impact visible briefly after combat ends. Battle timing, rewards, and salvage still use the existing rules.

## Cloud rollback protection

- Cloud restore guard (2026-12-09): explicit confirmation when local victories or XP exceed cloud values; cancellation retains local state with cloud sync disabled. A local recovery snapshot is required before cloud restore; storage failure aborts restore. Five pure decision cases passed before commit d3e25701. Authenticated browser integration, other progress dimensions, revision-aware reconciliation and recovery UI remain open. No schema or Firebase rules changed.

## Local persistence resilience

- Local save failure warning is deduplicated and clears after a successful retry. Mock storage/DOM regression passed for legacy save loading, repeated quota failures, preservation of prior stored progress, and recovery. Browser visual and actual storage-denial tests remain open.

## Audio lifecycle hardening

- Audio lifecycle hardening: clamp invalid volume settings, suppress duplicate pending playback requests, pause all clips when hidden, and tolerate absent menu elements. Mock Audio/DOM regression passed for autoplay gating, volume clamping, mining effect, hidden-tab suspension and no effect replay on visibility restore. Real browser audio balance and resume behavior remain unverified.

## Flight rendering hotfix

- Aligned ship heading and engine exhaust to the imported hulls. Docked player ships no longer emit exhaust.
- Restored visible player and enemy shots in WebGL and Canvas 2D, including stationary tracers in reduced-motion mode.

## v5.0 development preview

- Added a full-screen cinematic menu, locally hosted fonts, a persistent resource bar, grouped navigation, and five mobile navigation categories.
- Integrated licensed GLB ships and station equipment, planetary and Milky Way textures, and sampled audio with separate mix controls.
- Added a connected production graph, galaxy overlays and multi-jump routing, a searchable exchange and regional comparisons, and an interactive technology tree.
- Expanded the commander’s quarters, added selectable ambient camera views, and exposed interface scaling.
- Moved rendering, cloud integration, save functions, fleet helpers, economy helpers, audio, and shared styles out of the HTML.
- Preserved the existing local save key, database collections, systems and links. Verification and remaining release items are tracked in [V5-ACCEPTANCE.md](V5-ACCEPTANCE.md). The detailed visual overhaul and live authenticated regressions remain open.

## v4.9.0

- Added fleet previews, mining telemetry, industry valuation, galaxy zoom, market history, skill progression, station interiors and audio feedback.
- Updated the command layout, commander quarters, ambient viewing, and graphics controls.

## v4.1

- Added procedural planetary biomes, cloud layers, distant nebulae, orbital stations, animated traffic and mineral seams.

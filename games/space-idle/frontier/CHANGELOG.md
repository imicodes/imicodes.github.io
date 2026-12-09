# Frontier changelog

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

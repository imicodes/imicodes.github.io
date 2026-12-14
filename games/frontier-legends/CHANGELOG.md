# Changelog

## v0.3.2 — Stability and interface
- Replace malformed town panel expression with explicit building sections.
- Improve responsive layout, job cards and live status.
- Guard Pixi refresh with SVG fallback.
- Live browser verification pending.


## v0.3.1 — Startup hotfix
- Repair malformed general store expression that prevented JavaScript parsing.
- Validate initial Pixi map refresh before hiding SVG fallback.
- Preserve existing save key and gameplay.


## v0.3.0 — Living Frontier
- PixiJS 8.8.1 renderer loaded via pinned CDN module.
- Procedural terrain, mountains, forests, rivers, roads and settlement markers.
- Animated travel marker and drifting clouds.
- Shared zoom and pan controls; SVG fallback on initialization failure.
- Existing gameplay and local save key retained.
- Browser runtime and live deployment not yet verified; TypeScript/Vite migration deferred.


## v0.2.0 — Life on the Frontier
- Five equipment slots and purchasable gear; horses reduce travel time.
- Level-gated jobs, skill labels and five-job queue.
- Map zoom, pointer dragging and additional terrain detail.
- Existing local saves migrate by adding an empty queue.
- Queue resumes while game is open; full offline queue processing is pending.


## v0.1.0 — The New Frontier
- Interactive SVG world map with ten locations and thirty timed jobs.
- Character creation, twenty skills, XP and levelling.
- Inventory, starter tool, town services and ten quests.
- Timestamp-based offline completion, regeneration and local saves.
- Responsive desktop and mobile layout.

Known limitations: local single-player prototype; no cloud sync, queue, full equipment system or authoritative backend. Browser testing and deployment verification pending.

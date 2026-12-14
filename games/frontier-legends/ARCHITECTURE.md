# Architecture

- `world/catalog.ts` contains the survey coordinates, regions, contract families and resource mappings.
- `engine/simulation.ts` advances timestamped orders and calculates deterministic costs and rewards. Rendering and browser timers have no role in the simulation.
- `persistence/store.ts` runs read, advance and write operations in one IndexedDB read-write transaction. Queue removal and its rewards commit together. Tabs therefore read the most recent committed state before applying any action. A previous snapshot is retained for recovery.
- `rendering/map.ts` bundles PixiJS. It draws an imported terrain texture, a mipmapped sprite atlas, a journey layer and viewport-filtered HTML hit targets. The map projects simulation state but never commits gameplay. Search works independently of the GPU.
- `character/skills.ts` maps contracts to training. Accepted work records its quote. Older orders without a stored quote still settle with their original formula.
- `quests/dispatch.ts` tracks a chapter index and completed minutes, with rewards guarded by the expected chapter. `towns/projects.ts` applies local building bonuses. Construction debits materials at commissioning and consumes the pending project on settlement.
- `ui/hud.ts` and `ui/windows.ts` present progression and generate the floating controls.
- `main.ts` connects accessible HTML controls to simulation commands. The local economy, starter equipment and tutorial are in `character/progression.ts`.

For hosted multiplayer, move command validation, timestamp advancement and rewards to a trusted service. Treat the IndexedDB profile as local-only. A future transport can accept typed commands and return an authoritative snapshot with a monotonic revision and idempotency key. Competitive state must never be imported from a local export.

The location wheel in `src/ui/wheel.ts` keeps hover and selected actions separate from persistent game state. It computes estimates through the simulation's contract function. Only confirmed orders reach the scheduling transaction. The map positions the wheel on redraw and supplies the matching landmark sprite when the camera reaches a boundary.

The satchel view in `src/ui/inventory.ts` derives packed quantities by subtracting an equipped copy from each owned stack. Selection, filters, dragging and sort preference are interface state. Equipment and trading actions run through the existing transactional save update. The view uses the same gear, price and trading-post definitions as the town window.

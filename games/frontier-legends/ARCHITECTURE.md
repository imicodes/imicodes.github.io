# Architecture

- `world/catalog.ts` contains the survey coordinates, regions, contract families and resource mappings.
- `engine/simulation.ts` advances timestamped orders and calculates deterministic costs and rewards. Rendering and browser timers have no role in the simulation.
- `persistence/store.ts` runs read, advance and write operations in one IndexedDB read-write transaction. Queue removal and its rewards commit together. Tabs therefore read the most recent committed state before applying any action. A previous snapshot is retained for recovery.
- `rendering/map.ts` bundles PixiJS. It uses a single locally generated terrain texture and viewport-filtered HTML markers. The map projects simulation state but never commits gameplay. Search works independently of the GPU.
- `main.ts` connects accessible HTML controls to simulation commands. The local economy, starter equipment and tutorial are in `character/progression.ts`.

For hosted multiplayer, move command validation, timestamp advancement and rewards to a trusted service. Treat the IndexedDB profile as local-only. A future transport can accept typed commands and return an authoritative snapshot with a monotonic revision and idempotency key. Competitive state must never be imported from a local export.

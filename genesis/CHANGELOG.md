# Genesis development log

## Foundation — 2026-12-07
- Seeded 32×32 terrain, river, finite stone and regenerating wood.
- 20 autonomous citizens, hunger/thirst/energy/health, BFS movement, farming, water gathering, construction, death and events.
- Isometric canvas, citizen inspector, job assignment, placement, pan/zoom, speed controls, local saves and bounded offline catch-up.
- Simulation smoke test: 1,000 ticks, 20 survivors, nonnegative resources, completed cabin, valid positions.
- No unrelated repository files changed.

## Limitations / next work
- Canvas is isometric 2D, not final 3D; no professional assets yet. Workshop is buildable but not functional yet. Resource production currently overabundant, no capacity or housing occupancy. UI/browser and deployment not verified. Save uses localStorage rather than IndexedDB. Offline catch-up capped at 2,400 ticks; no server persistence.
- Next: production balance, housing capacity, storage, farming cycles, workshop recipes, citizen traits, tests and robust save validation. Then industry, economy, employment, businesses, relationships, generations, education, infrastructure, banking, government, justice, diplomacy, dialogue, multiplayer, graphics and optimization. All 46 specification systems remain acceptance targets; do not mark complete based on UI alone.

## Production batch — 2026-12-07
- Added four-person cabin allocation, slower outdoor rest, housing-linked happiness, basic traits and work XP with backward-compatible save defaults.
- Added warehouse capacity, crop harvest cycles and artisan tool production consuming wood and stone. Existing stock is retained even if above capacity.
- UI exposes resource capacity, housing, happiness, XP and artisan assignment.
- Limitations: shared inventories, no physical logistics, traits do not yet drive decisions, crop cycles are work-based not seasonal. Browser and runtime tests not yet executed. Next: test production balance and introduce industry and economic transactions.

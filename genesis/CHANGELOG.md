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

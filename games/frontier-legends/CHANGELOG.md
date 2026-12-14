# Changelog

## 0.4.2 · The lost survey

- Fit all 100 sites to a new painted terrain map with a transparent sprite atlas. Zoom, search jobs, follow the mounted settler and jump from the overview.
- Add four selectable portraits, a compact illustrated toolbar and live meters for level progress, energy and the active itinerary.
- Follow an eight-part story with NPC dialogue. The tracker locates the next job, shows minutes worked and pays a single reward per chapter.
- Train 20 skills that improve the wages and experience of specific contracts. New orders save the agreed pay, start time and experience when accepted.
- Spend local earnings and materials on a freight scale, feed barn and stage depot at each trading post. Construction continues offline and the completed improvements affect local trade, rest prices and wages.
- Preserve landmark IDs, existing saves and prior jobs. Recover compatible legacy skill investments when migrating a fresh browser from v0.3.

## 0.4.1

- Add original illustrated settlements, farm plots, corrals, mine entrances and trail camps to the world map.
- Render shaded ridges, blended terrain and groves. Show a walking settler along an active travel route.
- Place desktop controls around the map and let smaller location markers reveal the scenery.

## 0.4.0

- Replace the inline prototype with TypeScript, Vite, HTML controls and a locally bundled PixiJS renderer.
- Add an illustrated territory, searchable and filterable map markers, wheel and gesture controls, journey previews and location discovery.
- Add five starter professions, three contract lengths, eight itinerary entries and timestamped settlement while the browser is closed.
- Store saves and a previous snapshot in IndexedDB. Import legacy names, progression, balances, inventory, supported equipment, location and active actions. Leave the legacy storage key intact.
- Add save export and import, starter equipment, trading-post services and five repeat-safe tutorial claims.
- Add automated release verification and coverage for the foundation flows.

The prior changelog and prototype are retained in Git at `07cd67a836a4c28e1560a349fa0d0e1e52402b07`.

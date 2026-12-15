# Changelog

## Unreleased · Character screen

- Show the selected portrait, profession perk, level progress, completed contracts and landmarks in the settler record.
- Filter skills by local jobs or trained ranks. Keep the selected filter and scroll position when spending points.
- Stack the record above the skill list on small screens and keep filters within reach while scrolling.

## 0.4.4 · Equipment and satchel

- Replace the plain inventory list with a portrait and five equipment slots, a scrollable five-column bag and a parchment item inspector. Add original artwork for gear and the five local resources.
- Select a slot to see the item's effect and price. Buy available equipment at an idle trading post. Equip or remove with a button, or drag between a slot and the bag on desktop.
- Filter and sort the bag, inspect stacks and sell a single good at the local price. Show actual equipment bonuses and keep equipped copies out of the packed count.
- Retain the existing save schema and equipment effects. Clarify the horse's 25% reduction in travel time.

## 0.4.3 · Location wheel

- Open a wheel on a landmark instead of listing the three contracts in a separate window. The upper buttons show illustrated jobs and flag the active quest.
- Preview pay, experience, skill rank, resources, energy and travel time. Select a job before confirming it. The lower controls change the duration, dismiss the wheel and offer the applicable journey or local service.
- Keep the same contract queue and save format. Search and quest links open the relevant preview. Support touch, pointer hover, arrow keys and Escape.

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

## v0.6.43 — Market balance and trade conservation

- Bulk sale proceeds now follow per-unit market impact. Prices, executed totals and displayed Sell quotes agree, closing a same-station rebuy loop without changing owned stock.

## v0.6.42 — Responsive and lazy-rendering checks

- Expanded the responsive regression matrix and hardened on-demand ship previews against repeated clicks.

## v0.6.41 — Accessible feedback controls

- Added master volume, animation intensity and rate-limited operation alert sounds using the existing licensed sound pack.

## v0.6.40 — Personal objectives

- Track a real wealth, combat, exploration, industrial or fleet objective in the command centre using existing progress. Objectives do not award bonus currency.

## v0.6.39 — Skill search and career planning

- Search trained and available skills. Compare seven career plans against existing skills and queued training, with costs, prerequisites and durations.

## v0.6.38 — Tactical battle reports

- New tactical engagements keep actual applied damage, ammunition, reward or repair cost, and recovered salvage in a bounded report history.

## v0.6.37 — Refinery batch processing

- Select multiple materials for refining, compression or decompression with a batch limit, output previews and stock remainders.

## v0.6.36 — Financial ledger

- Recorded cash events now feed a Finance workspace with category filters and hourly and daily totals. Existing balances and earlier records are preserved.

## v0.6.35 — Multi-stop navigation

- Plot intermediate stops in the galaxy map. Routes follow existing jump lanes and advance only when the ship actually arrives.

## v0.6.34 — Named vessel roster

- Added individually named active and stored vessels with explicit boarding. Existing ship ownership quantities remain authoritative.

## v0.6.33 — Measured industrial operations

- Production networks now show recorded consumption, output, net stock and operating costs alongside configured rates. Reports start with new facility runs.

## v0.6.32 — Manufacturing procurement workflow

- Production chains now show local allocations, shortages, remote stock, contextual actions and base-price estimates. Reservations are revalidated before queueing.

## v0.6.31 — Saved loadouts and safe fitting

- Fitting sockets can replace equipment safely. Save, rename, apply and delete named hull loadouts with inventory, slot, CPU, power and cargo validation.

## v0.6.30 — Inventory and bulk transfers

- Added ore and general hold readouts, blueprint and remote stock views, asset sorting and valuation, and capacity-aware custom or bulk transfers.

## v0.6.29 — Object information and contextual search

- Added a shared information panel for items, ships, modules, skills, blueprints, facilities and systems. Search can open the selected object in the matching workspace.

## v0.6.28 — Command centre and notifications

- Added real stock and credit estimates, operations metrics, and bounded actionable notification history with filters and read state.

## v0.6.27 — Command OS visual system

- Introduced shared graphite surfaces, readable table styling, consistent action and status colours, keyboard focus indicators and larger touch targets.

## v0.6.26 — Cargo and workstation reliability

- Unified ore and general cargo allocation for transfers, mining, module removal and boarding. Added cargo regressions and a repeatable desktop and mobile browser smoke test.

## v0.6.25 — Mobile refinement

- Fixed five-group mobile navigation with safe-area spacing, compact non-sticky phone header and larger touch targets.
- Responsive dialogs, fitting, industry, search and scrollable tables; preserve table scroll on live updates.
- Reduced-motion CSS and 16px mobile inputs. No gameplay or save changes.
- JavaScript syntax checked; real-device and browser regression testing pending.

## v0.6.24 — Universal search and contextual actions

- Header search and Ctrl/Cmd+K shortcut; category filtering and local inventory/blueprint/skill details.
- Contextual shortcuts to ship inspection, system inspection, market, manufacturing and existing workspaces.
- Results capped at 60 per query; no automatic purchases or travel. Syntax checked; live browser verification pending.

## v0.6.23 — Mining and refining terminals

- Resource deposit table, theoretical yield, hold allocation and active extraction cycle status.
- Auto-mine availability uses existing canMine checks rather than raw cargo total.
- Refinery stock filter, raw/compressed inventory, conversion output and remainder previews.
- Existing extraction and processing mechanics unchanged; syntax checked, live browser verification pending.

## v0.6.22 — Tactical combat terminal

- Encounter table with target, damage type, power, bounty and salvage.
- Active battle and results in Combat workspace; quick return alert in other menus.
- Retain existing tactical controls and automation; responsive status panels and telemetry.
- JavaScript syntax checked; live browser regression pending.

## v0.6.21 — Market trading terminal

- Catalogue sorting by name, price and stock, quantity presets and bid/ask spread.
- Dedicated regional comparison and executed trade history views; preserve catalogue scroll.
- Existing quote and execution logic unchanged. Syntax checked; live browser verification pending.

## v0.6.20.1 — Interactive equipment slots

- Click sockets to open compatible local modules, stock, bonuses and fitting requirements.
- Equip into the exact selected slot or remove existing equipment with cargo and docking checks.
- Syntax checked; live browser testing pending.

## v0.6.20 — Graphical ship fitting

- Visual equipment banks, occupied and empty sockets, filtered module browser and local stock toggle.
- Existing fitting budgets, simulator, ship inspection and performance statistics retained.
- Responsive two-column workspace; no fitting mechanics or save changes.
- JavaScript syntax checked; live browser verification pending.

## v0.6.19 — Industrial production networks

- New Industry Networks tab with facility input/process/output diagrams, local stock shortages and nominal active material balances.
- Links to facility management and existing manufacturing dependency planner.
- Rates are configured capacity, not measured throughput; no changes to production mechanics or saves.
- JavaScript syntax checked; live browser verification pending.

## v0.6.18 — Fleet and empire command

- Owned ship registry across systems, separate catalogue and NPC pilot assignments.
- Empire overview, regional holdings, facilities, freight and supply routes, with links to existing management controls.
- Preserve existing local operations and docking requirements; view fleet while in space.
- JavaScript syntax checked; live browser and gameplay regression pending.

## v0.6.17 — Unified command ribbon

- Merge commander status and resource strip into sticky header with docking and commander shortcuts.
- Keep Account, Settings and Menu together on the right; remove classic game link and hide interface, navigation and visual-mode shortcuts while preserving renderer and existing handlers.
- Responsive ribbon and workspace-first layout. JavaScript syntax checked; live browser verification pending.

## v0.6.16 — Asset terminal

- Searchable inventory with cargo, local item and ship hangars, and all asset locations.
- Table/grid layouts, name/quantity/base-value sorting and existing transfer actions.
- Compact ship status and commander shortcut; cloud sync and account controls moved to header dropdown with existing IDs preserved.
- JavaScript syntax checked; browser and authenticated sync regression pending.

## v0.6.15 — Frontier Command OS

- Live command overview with fleet, facilities, credits, victories and jobs.
- Five navigation departments and shortcuts to existing gameplay.
- Industrial graphite/cyan theme, workspace-first layout and production grid styling.
- Preserve industry browser and dependency tree scroll during same-tab updates.
- JavaScript syntax checked; browser visual and gameplay regression pending.

## v0.6.14 — Management-first layout

- Hide permanent flight scene in both interface modes and expand gameplay workspace.
- Retain renderer and all assets in place; load on explicit Visual mode or ship inspection only.
- Skip 2D drawing outside visual mode and focus combat controls instead of hidden scene.
- JavaScript syntax checked; live browser and layout regression pending.

## v0.6.13 — Dedicated station interiors

- Dock into the main hangar, then visit distinct rooms for fitting, manufacturing, refining, research, invention, market trading, logistics, fleet command and quarters.
- Each room has its own layout and camera framing. Existing station controls and inventory remain available in their service panels.

## v0.6.12 — Ship viewer and Frontier Next

- Shared interactive ship viewer in Fitting, Manufacturing, Market and Hangar.
- Scene-first Frontier Next layout with a persistent switch back to Classic.

## v0.6.11 — Enclosed station hangar

- Separate docked scene, active ship, maintenance machinery and bounded orbit camera.

## v0.6.10 — Industrial operations and automation

- Timed facility construction and upgrades, configurable operator recipes, operating surcharge and expense/production ledger.
- Timed warehouse shipments and recurring supply routes with per-origin capacity.
- Four bounded worker calculation tests and syntax validation passed. Fuel is represented by a cash operating surcharge, not physical fuel inventory. Routes dispatch once on resume rather than replaying all missed trips; realised sales accounting and live browser/save regression pending.

## v0.6.9 — Industrial Empire

- Construct and upgrade four station-based facility types; shipyard and laboratory speed bonuses.
- Hire NPC operators for hulls, iron and circuits, consuming local materials and wages; bounded eight-hour offline catch-up.
- Warehouse is a foundation only; no unique storage bonus. Construction is immediate. Syntax and four worker calculation checks passed; browser and full save regression pending.

## v0.6.8.3 — Manufacturing workspace

- Embedded dependency tree with allocated stock and missing materials, procurement checklist and ordered production steps.
- Batch presets and larger hull specification panel using existing icons.
- JavaScript syntax checked; browser verification and interactive 3D previews pending.

## v0.6.8.2 — Industrial interface polish

- Research and facility progression bars, invention inputs and probability, blueprint copy cards and copying metrics.
- Job progress for newly started jobs, completion table and sortable estimated profitability.
- JavaScript syntax checked; browser verification pending. No new parallel research or accounting mechanics.

## v0.6.8.1 — Industry workstation

- Grouped scrollable blueprint library, ownership indicators and selected-product workspace.
- Manufacturing metrics, material availability bars and responsive styling.
- JavaScript syntax checked; visual browser verification pending.

# Frontier changelog

## v0.6.8 — Industry command centre expansion (2026-12-10)

- v0.6.3: Nine dedicated industry tabs and selected-product workflow.
- v0.6.4: NPC one-run copy broker; invention consumes a qualified researched copy run.
- v0.6.5: Mass Production training and up to four direct manufacturing slots; recursive planner remains exclusive.
- v0.6.6: Shopping list, remote inventory visibility, batch controls and existing production planner integration.
- v0.6.7: Quantum Processor, Advanced Alloy and Fusion Reactor recipes.
- v0.6.8: Selected-product estimated margin and recent completed build history.
- Partial milestones: player trading, parallel research, full accounting, owned infrastructure and end-to-end offline regression remain pending. JavaScript syntax and three calculation checks passed.

## v0.6.2 — Industrial facilities (2026-12-10)

- Added four regional facility types and three local access upgrades.
- Direct builds use installation fees and specialised production speed; research, copying and invention receive laboratory speed bonuses.
- Copy margin estimates include installation fees. Existing production plans unchanged.
- JavaScript syntax and facility profile checks passed; browser verification pending.

## v0.6.1 — Tier II invention (2026-12-10)

- Added Mining Array II, Pulse Cannon II and Shield Booster II with invention-only three-run copies.
- Invention uses researched originals, rare materials and credits; outcome fixed when queued.
- Added base-price margin estimates for copy builds.
- JavaScript syntax checked and probability endpoints checked; browser testing and specialist research skills pending.

## v0.6 — Blueprint laboratory (2026-12-10)

- Existing blueprints remain unlimited originals; timed copying produces five-run copies with inherited ME and TE.
- Direct single-run copy manufacturing consumes one run and materials.
- Research costs and durations increase by level; copying and research share a laboratory lane.
- Three calculation checks passed; browser testing, copy trading, invention and recursive copy production remain pending.

## v0.5.2 — Industrial mining operations (2026-12-10)

- Added mining-only extra ore capacity for specialised hulls, station compression and decompression at 10:1, hull yield bonuses and Orca local NPC mining support.
- Three multiplier checks passed; full separate inventory accounting and browser verification remain pending.

## v0.5.1 — Specialised resource extraction (2026-12-10)

- Added standard, rich and pristine ore yield grades, ice and gas harvesting sites and equipment requirements.
- Added Ice Harvester, Gas Harvester, Mining Drone Bay and Strip Miner, with fitting budgets and recipes.
- Added Coolant, Reactive Gas, Cryogenic Cell and Reactive Catalyst production.
- Four yield checks passed; browser verification and dedicated ore holds remain pending.

## v0.5 — Finite asteroid deposits (2026-12-10)

- Added per-system finite ore deposits with timed regeneration and remaining-ore survey information.
- Mining and offline catch-up are limited by deposit availability and cargo space.
- Four regeneration checks passed; browser verification, shared deposits, ore grades and specialised harvesting remain pending.

## v0.4.2 — Electronic warfare (2026-12-10)

- Added three manufacturable medium-slot electronic warfare modules with range, capacitor and cooldown limits.
- Added enemy capacitor and outgoing typed damage for standard shots and special weapons.
- Four electronic warfare checks passed; browser testing and balance verification pending.

## v0.4.1 — Combat automation and damage profiles (2026-12-10)

- Four incoming damage types with layer-specific resistances.
- Configurable automatic combat range, shield boost, armour repair, hull retreat and ammunition safety.
- Three resistance checks passed; browser verification, outgoing typed damage and electronic warfare remain pending.

## v0.4 — Tactical combat foundations (2026-12-10)

- Added range falloff and stance-based tracking for special weapon damage.
- Added shield and armour resistance and effective HP fitting statistics.
- Five calculation checks passed. Browser testing, damage types, electronic warfare and auto-combat profiles remain pending.

## v0.3.1 — Fitting simulator (2026-12-10)

- Added raw shield, armour and hull HP, capacitor recharge and base shot estimates.
- Added non-destructive fitting simulation and one browser-local configuration per hull.
- Calculation fixture passed; browser verification and resistance mechanics remain pending.

## v0.3 — Advanced fitting foundations (2026-12-10)

- Added CPU and power grid budgets, module resource requirements and fitting validation.
- Engineering increases fitting budgets by 5% per level.
- Existing fitted modules remain active even if over budget; new fittings must meet limits.
- Four budget calculation checks passed; browser verification, fitting simulation and advanced slots remain pending.

## v0.2.1 — Ship catalogue and information (2026-12-10)

- Grouped hangar and industry ships by profession.
- Added ship information dialogs with base attributes, fitting slots, skill requirements and manufacturing information.
- Preserved existing ship inspection and manufacturing controls. Browser verification pending.

## v0.2 — Ship training planner (2026-12-10)

- Select a target ship in the technology tree to see missing skills, prerequisite order, training duration and additional credit cost.
- Existing queued levels are included in the forecast; training remains manually queued.
- Preview: automatic plan execution and browser verification remain outstanding.

## v0.1 — Fleet specialisation (2026-12-10)

- Added seven ships: Assault Frigate, Battlecruiser, Mining Frigate, Exhumer, Freighter, Exploration Vessel and Carrier.
- Added five specialised skills and connected prerequisite paths.
- Hangar boarding buttons explain missing skill requirements; existing ship requirements are unchanged.
- New ships use existing model families and manufacturing recipes generated by tier.
- Reset public version numbering to v0.1 without resetting saves.
- Added an in-game release history popup and clickable version badge.

### Earlier development history (legacy version numbering)
- Preview: browser regression testing, ship mastery, training plans and unique abilities remain outstanding.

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

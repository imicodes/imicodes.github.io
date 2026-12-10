# Galactic Civilisation acceptance and roadmap

## Baseline and gaps

The V5 spec, acceptance report, changelog and Frontier modules establish the starting point. The existing systems below are partial implementations of the new specification. No row represents full V6 acceptance.

| § | Existing baseline | Remaining scope |
| --- | --- | --- |
| 1 | Fleet catalogue, stat cards, slots and Command unlocks | Specialised classes, fittings, mastery and comparison |
| 2 | Technology graph, prerequisites and serial training | Expanded skill catalogue, plans, certificates and migration |
| 3 | Three fitting slot types and module bonuses | Resource budgets, advanced slots, simulation and fit sharing |
| 4 | Tactical battle, range, capacitor, modules and loot | Weapon application and counters, fleet AI, combat profiles and losses |
| 5 | Regional ore, manual and auto mining, cargo caps | Finite and regenerating deposits, grades, surveys, holds and fleet extraction |
| 6 | Blueprints, efficiency, reservations, graphical plans and queue | Copying, invention, facility rules, cost and slot pressure |
| 7 | Simulated prices, bulk trades, ledger and regional quotes | Supply and demand, orders and fees, NPC production and balance instrumentation |
| 8 | 100 linked systems, regions, security and route planner | Additional spaces, travel risks, security effects and route policies |
| 9 | Timed scans, relic rewards and combat signatures | Probes, persistent signatures, hacking, escalations and specialised loadouts |
| 10 | Regional mission objective and faction reputation | Agents, standings, difficulty, mission catalogue, loyalty store and arcs |
| 11 | Operations and pilot hiring | Corporate accounts, roles, permissions and alliances |
| 12 | NPC mining and patrol timers | Persistent pilots, equipment, expenses, job diversity and fleet commands |
| 13 | Timestamp-based colony extraction | Planet-specific networks, limits, costs and transport |
| 14 | Outposts and colony upgrades | Facility classes, maintenance, construction, fuel and defences |
| 15 | Faction zones and claims | Contested sovereignty, sanctions, treaties and war |
| 16 | Docked station inventories and adjacent travel | Physical deliveries, collateral, insurance and automated freight |
| 17 | Enemy wrecks and player repair fees | Consequential losses, recoverable cargo, insurance and kill reports |
| 18 | Local trades and mission rewards | NPC contracts plus separately identified authenticated shared contracts |
| 19 | Flight Academy, skills, reputation and records | Distinct career ladders, certificates and titles |
| 20 | Timestamped jobs, skill and pilot catch-up, serial factory queue | Complete bounded catch-up with domain-specific costs and hazards |
| 21 | Save key, owner marker, timestamps, Firestore transactions, recovery copies and reconnect | Per-account local state, revision conflicts, cross-device reward deduplication and recovery UI |
| 22 | Grouped navigation and selected dedicated screens | Facility, fleet, contract, asset and wallet workspaces; explanatory stats |
| 23 | Starter career and item economy | Balance simulations, calibrated sinks and progression across professions |
| 24 | Separate rendering, industry, market, cloud and save modules around a shared engine | Domain modules, data definitions and explicit state interfaces |
| 25 | V5 QA and current regression coverage | A maintained V6 test suite, physical-device, network, performance and economy verification |

## Implementation order

| Release line | Milestone | Prerequisites |
| --- | --- | --- |
| 6.0 | Save ownership, recovery and bounded offline simulation | Compatibility fixtures and durable job identity |
| 6.1 | Data-driven ships and skill plans | Migration rules and verified save compatibility |
| 6.2 | Fitting and tactical combat | Ship, skill and module definitions |
| 6.3 | Mining professions | Specialised fleet capacities and bounded extraction |
| 6.4 | Industrial production and research | Material chains, mining supplies and factory reservations |
| 6.5 | Regional markets and simulation | Production and consumption flows, order accounting and balance fixtures |
| 6.6 | Exploration, security, routes and agents | Ship fittings, regional economy and reproducible world definitions |
| 6.7 | NPC pilots and fleets | Order execution, resource ledgers and per-pilot costs |
| 6.8 | Planetary industry and logistics | Station-specific inventory, industrial dependencies and physical shipments |
| 6.9 | Corporations and infrastructure | Wallet and inventory permissions, facilities and logistics |
| 7.0 | Sovereignty and faction warfare | Diplomacy, fleet capability and infrastructure |
| 7.1 | Contracts, loss and insurance | Escrow, physical delivery, combat/event records and payouts |
| 7.2 | Interface, performance and balance | Working domain systems and cross-profession simulations |

Genuinely shared inventory, wallet mutations, contracts and sovereignty need authenticated, authoritative transaction validation and rules. Guest or NPC simulations must be labelled. The roadmap assumes GitHub Pages and existing Firebase services. It does not assume extra infrastructure.

## v6.0.0-preview.1 checklist

- [x] Sequential production respects the completion timestamp of a direct manufacturing job and carries saved deadlines across bounded catch-up passes.
- [x] Automated tests cover sequential orders, the shared lane, paused/blocked work, missing reservations and duplicate-credit prevention after reload.
- [x] Auto-mining uses bounded arithmetic from saved deadlines, obeys cargo limits and awards collected ore and skill XP once.
- [x] Desktop Edge and Pixel 7 emulation exercised startup from legacy saves, offline time advances, repeat reloads and lifecycle save events. Physical-device suspension and signed-in Firebase checks remain open.
- [ ] Complete account-scoped save migration, authenticated simultaneous-device validation and recovery UI.
- [ ] Audit offline limits and costs for mining, combat, logistics, construction, NPC trading and planetary operations.
- [ ] Implement and verify the later milestone rows.

## v6.0.0-preview.2 account saves checklist

- [x] Guest and UID-specific local saves, legacy owner migration, explicit guest import, and account state replacement implemented.
- [x] Revision gates, stale/missing remote protection, and downloadable local recovery on conflict implemented.
- [x] Four reconciliation tests and desktop/Pixel 7 browser integration with a shared transaction fixture. Verified account switching, offline retry, recovery download, and no guest-to-account transfer without consent.
- [x] Desktop Edge and Pixel 7 emulation used the real Firebase Web SDK against an isolated Firestore emulator with owner-only rules. Verified cross-account read denial, an actual browser network interruption, competing revisions, recovery retention and resync.
- [ ] Verify signed-in production Firebase on a disposable test account across desktop and mobile contexts. Deployed Frontier collection rules are not verifiable from checked-in dashboard backup rules.

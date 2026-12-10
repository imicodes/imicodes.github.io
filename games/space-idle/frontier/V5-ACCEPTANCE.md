# Frontier v5.0 acceptance

**Release status:** Development preview. The development preview is published on GitHub Pages. Full v5.0 acceptance remains open. The preview is based on the canonical [15-section specification](V5-SPECIFICATION.md) from the repository’s default branch.

A section is verified only for the behavior and evidence named below. Partial sections remain open for the release.

| § | Requirement | Status | Evidence and remaining work |
| --- | --- | --- | --- |
| 1 | Professional graphical overhaul | Partial | Integrated licensed GLB hulls, orbital station, rock models and facility dressing. Detailed models use PBR maps with reduced texture resolution. Planet and Milky Way images are WebP. Updated mining beam has an additive core and impact light. Desktop WebGL screenshots document the result. Finish art direction across the entire fleet, nebulae and room materials, and review mining and combat effects at each graphics preset. |
| 2 | Cinematic main menu | Implemented, tested in preview | Full-screen animated WebGL composition reuses the flight canvas. Continue, Settings, Account, Help and Changelog use real screens or links. Sampled music activates after a trusted gesture. |
| 3 | Complete interface redesign | Partial | Bundled fonts, shared tokens, resource bar, contextual visuals and categorised navigation are in place. Galaxy, Industry, Market, Technology and Quarters have specific layouts. Remaining legacy views still share the old card layouts and some legacy cascade rules remain. |
| 4 | Advanced graphical industry planner | Verified in Edge preview | Desktop and mobile graph controls, layouts, branches, fit, drag, wheel, touch pinch, availability, station stock and Market/Galaxy links. Verified timed production and reservations during a real manufacturing run. Fit displays the entire graph and can be small on a phone. |
| 5 | Galaxy map overhaul | Verified in Edge preview | Preserved 100 IDs and 185 jump lanes. Verified search, station/resource filters, faction/security overlays, panning, wheel and touch pinch, two actual jumps, cancellation after current hop, and survey persistence. |
| 6 | Complete market experience | Verified in Edge module integration | Verified bulk Iron buy/sell, persisted executed ledger and chart, separate simulated quotes, regional comparisons and phone/search controls. Quote parity checks cover existing pricing and bulk rounding. |
| 7 | Technology tree | Verified in Edge module integration | Interactive graph with costs, durations, prerequisites and queue. Mining level 1 completed in real time and survived reload via the existing queue path, Missiles correctly locked at Gunnery 0, and compatibility checks preserved existing levels and prior queue entries. |
| 8 | Premium station environments | Partial | Distinct layouts, lighting and models for the hangar, fabrication, refining, exchange, lab and quarters. Inspected desktop captures of the hangar, fabrication, refinery and quarters. Full visual sign-off and a review of all camera interactions in the lab and exchange remain. |
| 9 | Commander’s quarters | Implemented, partial QA | Personal room, fleet registry, estimated wealth, achievements, objectives, active jobs and owned infrastructure. Inspect with a progressed empire and verify the panorama across portrait and desktop. |
| 10 | Audio overhaul | Implemented, partial QA | Sampled background music, docked/flight ambience, mining, manufacturing, refining, combat, travel and interface clips. Four volume channels. Verify audible balance, loops and controls across browser engines. |
| 11 | Ambient mode | Implemented, partial QA | Selectable camera subjects, automatic 18-second camera cadence, compact telemetry and isolated camera view state. Selector, toggle and exit exercised. An actual eight-second mining cycle completed with ambient mode active and preserved its cargo. Automatic camera transitions verified across a full 72-second desktop Edge loop and the station-to-planet transition on an emulated Pixel 7. Reduced motion holds the selected view. Long unattended display and physical-phone testing remain. |
| 12 | Mobile experience | Partial | Five primary categories and secondary popover. Edge touch checks at 393 × 851 and 851 × 393 plus an industry pinch test. Expanded graph readability and inventory/fleet ergonomics on physical devices remain. |
| 13 | Performance and accessibility | Partial | Self-hosted renderer, lazy model and texture caches, compressed textures, quality and FPS controls, UI scale, OS/game reduced motion, hidden-tab and offscreen redraw suppression and Canvas 2D fallback. Need a longer memory profile, lower-end device tests and full accessibility coverage. |
| 14 | Refactor | Partial | External rendering, cloud, saves, fleet, economy, production, galaxy, audio, UI, asset and stylesheet files. The classic-script gameplay core still shares global state and retains several bundled simulation and event responsibilities. |
| 15 | Testing and acceptance | Partial | Browser regressions cover mining, storage, refining, manufacturing, trading, combat, exploration, skill queue and fleet boarding. Legacy guest saves survived reload and preserved progression. Production OAuth, authenticated cloud save round-trip and two-session presence need a signed-in test on an authorised Firebase origin. |

## Browser evidence

- Desktop and mobile baseline was recorded on the live v4.9.0 origin.
- The preview was served at the matching Frontier path on an isolated loopback origin. Microsoft Edge exercised real time-based jobs and a WebGL context. Phone tests used Pixel 7 device emulation.
- Industry and Galaxy captured screenshots of real populated screens after controls were exercised. Desktop and phone captures were also inspected for visible geometry, spillover, clipped controls and text.
- Fixed three browser findings during QA. Industry icons no longer overlay node labels, branch controls work after mouse panning, and the summary’s stable DOM prevents Undock clicks from racing its one-second update.

## Save, cloud and scope

The existing `space-frontier-v3` key, Firebase imports and service paths were retained. The preview adds survey flags to the saved object without changing system IDs, and clears a session-only route on cloud restore. Cloud SDK and configuration loaded in the local browser. Firebase reported that the loopback origin is outside the authorised OAuth domains. No account data was written to production during QA.

Only files under `games/space-idle/frontier/` were changed. [Asset credits and licences](ASSET-LICENSES.md) and the [changelog](CHANGELOG.md) are beside the game.

## Screenshot index

| View | Preview evidence |
| --- | --- |
| Flight deck and main menu | [Desktop](qa/screenshots/frontier-desktop.webp), [menu](qa/screenshots/frontier-menu.webp) |
| Phone and landscape | [Portrait](qa/screenshots/frontier-mobile.webp), [landscape](qa/screenshots/frontier-landscape.webp) |
| Production planner | [Desktop](qa/screenshots/industry-desktop.webp), [portrait](qa/screenshots/industry-mobile.webp) |
| Galaxy | [Desktop](qa/screenshots/frontier-galaxy.webp), [portrait](qa/screenshots/candidate-galaxy-393.webp), [landscape](qa/screenshots/candidate-galaxy-851.webp) |
| Market and research | [Exchange](qa/screenshots/frontier-exchange.webp), [technology](qa/screenshots/frontier-technology.webp) |
| Station environments | [Hangar](qa/screenshots/frontier-hangar.webp), [fabrication](qa/screenshots/frontier-fabrication.webp), [refinery](qa/screenshots/frontier-refinery.webp) |
| Panoramic room | [Quarters](qa/screenshots/frontier-quarters.webp) |
| Fleet and tactical regression | [Fleet](qa/screenshots/candidate-fleet-webgl.webp), [combat](qa/screenshots/candidate-combat-webgl.webp). From the prior integration art pass. |

The final browser smoke exercised native WebGL and a separate WebGL-disabled context. The 2D canvas rendered and responded to Undock. The desktop run verified OS reduced motion, loaded the vendored fonts, applied interface scale and a graphics preset, and successfully fetched the music after user interaction.

## Audio lifecycle follow-up — 2026-12-09

Audio lifecycle hardening: clamp invalid volume settings, suppress duplicate pending playback requests, pause all clips when hidden, and tolerate absent menu elements. Mock Audio/DOM regression passed for autoplay gating, volume clamping, mining effect, hidden-tab suspension and no effect replay on visibility restore. Real browser audio balance and resume behavior remain unverified.

## Local persistence regression (2026-12-09)

Local save failure warning is deduplicated and clears after a successful retry. Mock storage/DOM regression passed for legacy save loading, repeated quota failures, preservation of prior stored progress, and recovery. Browser visual and actual storage-denial tests remain open. Existing save key and Firebase paths unchanged. Sections 13–15 remain partial.


### Cloud persistence regression evidence (§14–15)

Cloud restore guard (2026-12-09): explicit confirmation when local victories or XP exceed cloud values; cancellation retains local state with cloud sync disabled. A local recovery snapshot is required before cloud restore; storage failure aborts restore. Five pure decision cases passed before commit d3e25701. Authenticated browser integration, other progress dimensions, revision-aware reconciliation and recovery UI remain open. No schema or Firebase rules changed.

## Combat feedback regression

The exhaust hotfix corrected imported model orientation and aligned plumes with rear nozzles. Edge verified weapon fire with reduced motion enabled and disabled, including Canvas 2D fallback. The debrief preserves the final shot after combat state clears and exposes the same salvage action used by the wreck list. Desktop and emulated mobile Edge verified the reward, salvage transfer, final-shot aftermath and save reload.

## Ambient camera tour evidence (§11)

Edge exercised the full station, planet, belt and current-system cycle in real time on desktop, including camera changes after pausing orbit. A Pixel 7 viewport exercised the automatic station-to-planet transition, reduced-motion pause and exit without horizontal overflow. The Canvas 2D fallback displayed the selected planet and belt views. An eight-second mining cycle completed during Ambient mode, and the cargo was still aboard on exit.

[Desktop camera capture](qa/screenshots/ambient-tour-desktop.webp) · [Phone camera capture](qa/screenshots/ambient-tour-phone.webp)

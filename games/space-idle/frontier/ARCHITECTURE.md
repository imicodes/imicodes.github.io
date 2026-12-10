# Frontier architecture

## Runtime

Frontier is a static GitHub Pages game. The shared configuration module lives under games/fruit-legends/online. The management page loads classic JavaScript modules in script order. game.js owns simulation state, current workspace and the main tick. The page does not start the optional Three.js scene. frontier-interface.js opens it on demand for ship previews and visual modes.

## State and persistence

saves.js reads guest and account-scoped profiles and migrates the earlier save key. A profile carries the game snapshot, owner and revision. cloud.js uses the existing Firebase SDK and collections. save-reconciliation.js evaluates dirty and clean revisions. A conflict may retain a local recovery snapshot. This branch keeps these store interfaces and rules.

New fields are optional in older saves. They initialize when used. No new field replaces the existing owner, credits, station inventory, fittings, training queue or construction records. Notification, cash, facility and combat histories retain 80, 200, 120 and 60 entries respectively.

## Gameplay boundaries

- cargo.js allocates ore first to the dedicated hold and then to general space. Transfers, mining, boarding and cargo-reducing fitting changes use that result.
- fleet.js validates module changes and reconciles vessel identities against station ownership. Roster records carry names and IDs. Station counts remain the ownership source. Large fleets beyond the 500-record detail limit use the aggregate view.
- production.js resolves recursive recipes against one stock budget and runs from saved deadlines. Reserved materials belong to the order until consumed or released.
- economy.js records new credit transactions. exchange.js calculates and executes market quotes using the same price impact. Credits remain in s.credits.
- command-centre.js records actual facility runs, estimates priced stock and retains actionable notifications.
- frontier-galaxy.js plots ordered stops using actual lanes. The simulation validates and executes each jump.
- technology.js calculates training prerequisites, costs and projected queue time. Only the normal training command queues a level.

## Verification

The Node tests run pure helpers and isolated simulation fixtures. The Playwright harness serves the repository with its production directory structure and uses fresh browser contexts. See TEST-REPORT.md for commands and the scope of browser fixtures.

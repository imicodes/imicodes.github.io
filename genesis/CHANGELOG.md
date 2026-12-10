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

## Industry and colony economy — 2026-12-08
- Added ore extraction, sawmill planks, smelter metal and workshop tools with input/output recipes, capacity checks and assignable jobs.
- Added market building, scarcity-based food/water prices, citizen balances, treasury-funded wages and market revenue. Unaffordable essentials remain free rationed supplies; no private businesses or order book yet.
- Added industry UI, citizen balances, treasury statistics, recipe chains, winter crop slowdown and diligence-linked energy use. Existing saves migrate automatically.
- Executed two 1,000-tick simulation smoke tests from committed source: baseline and industrial colony with completed production buildings and assigned workers. Both retained 20 survivors and conserved total currency; industrial test produced 120 tools and 366 paid trades with nonnegative resources.
- Limitations: tests use a JavaScript harness stripping module export keywords, not a browser; industry test preplaces completed buildings. Deployment and UI interaction not verified. Shared inventory, simplistic wages and prices, no individual business accounts, no private ownership. Next: business accounts, employment contracts, market orders, relationships and generation systems. All 46 systems remain the overall target.

## Society and generations — 2026-12-08
- Added social needs, autonomous socializing, reciprocal relationship scores, adult partnerships, family parent IDs, births constrained by housing and supplies, aging and old-age death, bounded personal memories and child learning instead of employment.
- Inspector displays social needs, age, partners, parents, children, strongest relationships and memories; roster updates on births. Existing saves migrate.
- Simulation harness: 3,000 ticks retained 20 citizens, generated 134 directed relationship entries and conserved 900 credits. Birth scenario tested with prearranged partners and completed housing.
- Limitations: simplified annual cycle (12 game days), no pregnancy, inheritance, extended kinship checks, schools or interactive family graph yet. Business ownership and market orders still outstanding. Browser/deployment not verified. Next: private businesses and contracts, education, inheritance, infrastructure and remaining roadmap.

## Education and inheritance — 2026-12-08
- Buildable schools accelerate children's education; inspector displays education and inherited credits. Death transfers balances to living children and partner, or treasury if no heirs. Ancestor traversal prevents partnerships between known blood relatives. Newborns no longer age on their birth tick.
- JavaScript harness: 2,880 ticks, controlled old-age death, child education reached 100, child inherited 17 credits, total currency conserved at 900.
- Limitations: schools do not require teachers, inheritance is cash only, no qualifications or pregnancy yet. Browser/deployment not verified. Next: businesses, contracts, market orders, infrastructure and remaining roadmap.

## Infrastructure — 2026-12-08
- Added water-only bridge placement, wooden bridge rendering, construction from adjacent accessible tiles and traversal over completed bridges.
- Builders now select reachable unfinished sites and approaches by BFS distance, allowing sequential construction across wider rivers; unreachable sites no longer monopolize builders.
- Three JavaScript harness assertions passed: near-bank bridge selected first, second span becomes reachable after completion, and far-bank cabin becomes reachable after both spans complete. This tests selection, not full construction or browser interaction.
- Limitations: no roads or transport networks yet; other jobs still use proximity-based target selection. Browser and live deployment unverified. Local offline catch-up remains bounded; GitHub Pages cannot run an authoritative always-on simulation. Next: full construction regression, private businesses, employment contracts, market orders and remaining roadmap.

## Enterprise foundation — 2026-12-09
- Completed industrial buildings can acquire citizen owners with a 10-credit capital transfer. Daily matching assigns eligible existing industry workers to a private workplace. Private production receives a two-credit treasury purchase and pays one credit from the business account; public work retains treasury wages.
- Existing saves require no new mandatory fields. Currency accounting must now include business balances.
- Limitations: fixed-price public procurement and shared material inventory, no market orders, ownership succession, contract cancellation or enterprise UI yet. Runtime and deployment tests not executed in this batch. Next: test conservation including business balances, handle stale contracts and deceased owners, expose accounts and contracts in UI, then implement market orders.


## Enterprise lifecycle — 2026-12-09
- Contracts are cleared when a worker dies, changes occupation, or their private workplace becomes invalid. Added cancellation and total currency helpers.
- Business ownership passes to a living partner or adult child; otherwise the business is liquidated into the treasury and contracts cleared. Succession also works for owners with no personal cash.
- JavaScript harness executed from the proposed source: succession, stale contract cleanup, liquidation and 1,000 simulation ticks passed; total currency remained 900 credits. Harness strips module export keywords; browser and deployment not verified.
- Interim policy: minors cannot inherit operating businesses, no sale or ownership shares, and liquidation transfers capital to treasury rather than minor heirs. Next: enterprise UI, private inventory and market orders, broader regression tests and remaining roadmap.

## Private inventories and procurement — 2026-12-09
- Enterprise management and manual release preferences from earlier commits are now documented. Private firms hold their own stock, purchase inputs from the treasury, pay workers, and attempt to sell finished goods back to public stock. Manual buy/sell controls expose stock and purchases. Liquidation returns inventory to public stock.
- JavaScript harness tested input purchase, production, sale and 1,000 ticks with nonnegative public resources and 900 conserved credits. Browser and deployment not verified.
- Interim policy: 120 units per private commodity, treasury counterparty only, automatic sales at scarcity prices, liquidation may exceed public storage to avoid deleting goods. No peer-to-peer order book yet. Next: market orders, working capital and broader economic balance, regression tests and remaining roadmap.

## Peer spot trading and working capital — 2026-12-10
- Added direct atomic commodity transfers between private businesses, without treasury settlement, and owner investment/withdrawal controls. Enterprise UI supports one-unit peer purchases at the current public reference price and five-credit capital transfers.
- Validation rejects self-trades, insufficient stock/funds, storage overflow and invalid quantities/prices. Currency transfers debit and credit equal amounts.
- Limitations: manual spot trades only, no standing orders, escrow, autonomous matching, credit or insolvency rules. Withdrawals may exhaust operating funds. Runtime/browser/deployment tests not executed in this batch. Next: regression tests, persistent market orders and autonomous procurement.

## Standing market orders — 2026-12-10
- Added persistent limit buy/sell orders with immediate cash or goods escrow, cancellation, partial fills, price-time matching at the older order price, and buyer price improvement refunds. Matching runs each simulation tick, including offline catch-up. Currency accounting includes escrow; liquidation cancels orders before transferring assets.
- Added regression assertions for escrow, partial fills, cancellation and currency conservation. Tests added but not executed in this run.
- Interim policy: 500 open orders maximum, 120 units per order, integer prices 1–100, no self-matching, no expiry. Orders are simulation API only; player UI and autonomous order placement are next. Browser and deployment unverified. Existing local save architecture and free hosting unchanged.


## Standing order interface — 2026-12-10
- Enterprise panels now expose commodity, quantity and limit price controls for buy/sell orders, remaining quantities, escrow and cancellation. Accepted orders attempt immediate matching and save locally; cancellation also saves immediately.
- Existing spot trades remain available. Orders continue matching during simulation ticks and bounded offline catch-up.
- Limitations: no autonomous procurement, order expiry or market-wide depth view yet. Browser and regression execution not verified in this batch. Next: autonomous procurement and supply offers, test matching and save reload, verify deployment.

## Autonomous enterprise market — 2026-12-10
- Daily private industry procurement targets four production batches of inputs and offers output surplus above two batches at the public reference price. Automatic orders retain at least five credits in available working capital at placement, avoid duplicate same-side commodity orders, and expire after two game days with escrow refunds. Manual orders do not expire. Existing public procurement remains a fallback.
- Committed simulation and regression source executed together in a JavaScript harness (module export/import syntax stripped): 1,000-tick enterprise conservation, market partial fills, automatic procurement, expiry and conservation passed.
- Limitations: fixed policy rather than profit forecasting, no player opt-out or market depth display yet; expiry is checked on daily market runs. Browser and deployment not verified. Next: market depth, automation controls, save round-trip tests and remaining specification systems.

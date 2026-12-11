# Frontier development progress

Branch baseline: GitHub main at v0.6.25. The roadmap checklist records full acceptance separately from individual implementation commits.

| Release | Work and evidence |
| --- | --- |
| v0.6.26 | Consolidated hold allocation and bounded transfers, fixed capacity checks in fitting and boarding, and improved focus and table scroll restoration. Four cargo regressions and a repeatable two-width browser smoke suite added. Full gameplay and authenticated cloud audit remains open. |
| v0.6.27 | Shared Command OS palette and component states across existing workspaces. Further consolidation of duplicated interface markup remains open. |
| v0.6.28 | Real balance, priced assets, retained trades, facilities, pilots, production, training and freight metrics. New saved alerts are actionable and capped at 80. General financial accounting and predictive shortages remain open. |
| v0.6.29 | Contextual information and exact workspace links. Browser checks exercised item details, Market navigation and notification actions. Fixed a mobile rule that concealed the first data row. |
| v0.6.30 | Capacity-aware asset terminal with quantities, sorting, valuations, blueprint/remote views and selected transfers. Browser regression verifies conservation and clamps loads to the hold limit. |
| v0.6.31 | Stored named hull loadouts, atomic stock changes, validated exact-slot replacement and cargo-safe removal. Three pure fitting regressions and browser equip/remove/apply checks passed. Live side-by-side comparison remains open. |
| v0.6.32 | Integrated procurement amounts, stock/market links, valuation and reservation validation with the existing recursive queue. A dependency regression verifies that shared inputs are reserved once. Transport remains a separate workspace. |
| v0.6.33 | Added recorded material consumption, output and expenses to configured production networks. Saved run history is bounded; elapsed-time rates, zoom and multi-facility graph interactions remain open. |
| v0.6.34 | Backfilled named vessel identities and explicit boarding on top of existing ship counts. A pure legacy accounting check verifies that roster migration never changes ownership. Per-hull loadouts, fleet groups and vessel-specific automation remain open. |
| v0.6.35 | Added ordered intermediate stops using existing lanes and travel checks. Route unit tests pass. Facility and fleet map filters and persisted itineraries remain open. |
| v0.6.36 | Finance records cash flow from actual trades, training, production fees, combat and empire events. History is bounded and begins at upgrade. Return-on-investment analysis and charts remain open. |
| v0.6.37 | Added docked multi-resource batch processing and quantity previews for all three existing conversions. New extraction priorities and NPC supply rules remain open. |
| v0.6.38 | Added bounded tactical battle reports for actual applied damage, missiles, elapsed time, rounds, credits and recovered salvage. Existing combat AI and outcome rules are retained. Offline tactical campaign acceptance remains open. |
| v0.6.39 | Searchable skill selection and seven career projections using the current queue and prerequisites. Automated prerequisite, time and cost coverage added. Custom persistent plans remain open. |
| v0.6.40 | Six measurable, reward-free personal goals with a saved command-centre tracker. Existing academy milestones still operate separately. Expanded achievement history remains open. |
| v0.6.41 | Master gain, reduced-motion integration, adjustable notification animation, and throttled existing notification audio. Physical-device audio checks remain open. |
| v0.6.42 | Twelve workspaces checked at all nine specified viewport profiles. No eager Three.js, renderer or GLB requests during management. Mobile menu used with touch emulation. Requires real-device and long-session performance profiling. |
| v0.6.43 | Closed a bulk-sale same-station rebuy loop by making sale impact apply to each filled unit. Verified both round-trip directions in 60 configurations and bounded the large-stack quote. Wider economy and progression simulation remains open. |
| v0.6.44 | Acceptance harness and evidence added. Full acceptance is still open. See V0.6.44-ACCEPTANCE.md. |

## Overnight candidate — 2026-12-11

- v0.6.36: added category-filtered cash-flow charts for the last hour and day with accessible bucket tables; only retained ledger events are used. No save changes. Commits a280109f75df87c5a83bc40ddb26e2d9d294c581, f9588477669b4377aae980cc4878f92b1b7aef1d, d6803c0d3b414a129108e8739ad1f11327ab2ba4. Two exact-source helper checks executed successfully in JS; Node suite and browser verification pending. ROI and forecasting remain open. Branch frontier/overnight-2026-12-11; no deployment. Next: fleet or route persistence.

- v0.6.35: persist selected system, intermediate stops and active itinerary in the existing account snapshot; restore on profile load, validate indices and resume only after expected arrival. Save queued jump and expected destination together. Commits f31849278bf0d783bbc4b26efbcae4503b5100b1, 5a6b964186e6d1c850ca7ec01c8bd317d664b48d, bb80ded84e6564bc6f259e36f2a1e1c213cfe01f, b74f1510c0f2e555f575a0b6de348b88c16cf438. Two exact-source JS checks passed (in-flight resume/completion and malformed state); added qa/itinerary.test.mjs, full Node/browser and cloud reload checks pending. No deployment. Fleet/freight overlays still open.

- v0.6.33: conservative operating runway in Networks aggregates shared station input demand and global operating wages; shows full minutes of stock and cash remaining without assuming incoming supply. Commits 3d41418d094022c212a2a842d2da2b4a2a0ee218, 0444b934e35fe606dce0b481387204a56d69853c, 86b9ea7f3d0553359d5182d9d284de50802b081a, 773eb7a8a2d99f3a580aa0983fdd78acad69ffdc. One equivalent JS fixture executed successfully; committed Node tests and browser integration not executed. Measured elapsed-time rates, utilisation and graph interactions remain open. No deployment.

- v0.6.34: added editable persistent organisational group labels to named vessel roster, sorted by group; no pilot assignment or automation implied. Code 900cadba904428cad9d3ec69d22c57316e9a4988; cache ddd6a03af58dab94107030efcfeb42ac3cc66783; regression b23df48f6f2ffa8016ab2758122232409e5067e0. Exact-source reconciliation fixture passed in JS; Node suite and browser UI not run. Individual fittings and operational groups remain open. No deployment.

# Development backlog

- Browser smoke tests and deployment verification
- Navigation unreachable destinations and obstacle handling
- Dungeon raid balancing and collision
- Performance spatial indexing
- v0.8 business simulation

## Completed v0.7.9
- Closest walkable destination and disconnected route safety.
- Regression suite: run `node games/mmo-architect/regression.mjs` from repository root.

## v0.8.0 completed
- Rival market and financial forecasts.
- Next: support tickets, infrastructure costs, staff roles, retention and acquisition reporting.

## v0.8.1 completed
- Customer support staffing, tickets and satisfaction effects.
- Next: infrastructure operating costs and reliability.

## v0.8.2 completed
- Infrastructure reliability tiers and operating costs.
- Next: specialist studio employees and departments.

## v0.8.3 completed
- Specialist departments and payroll.
- Next: marketing campaigns and acquisition analytics.

## v0.8.4 completed
- Marketing campaigns and acquisition metrics.
- Next: financial management and reporting.

## v0.8.5 completed
- Business borrowing, principal repayments and interest accounting.
- Next: retention analytics.

## v0.8.6 completed
- Retention analytics and player segment satisfaction.
- Next: infrastructure incidents and maintenance.

## v0.8.7 completed
- Navigation destination caching and walkable-cell fast path; four regression checks.
- Infrastructure incidents remain pending; prioritise browser smoke tests and dungeon regressions.

## v0.8.8 completed
- Invalidate stale routes when actors are externally relocated; three regression checks.
- Next: dungeon lifecycle and browser smoke tests.

## v0.8.9 completed
- Dungeon pursuit independent of attack cooldown; defeated characters excluded from shockwaves.
- Next: browser smoke tests and dungeon lifecycle.

## v0.8.10 completed
- Cap dungeon damage events at remaining health and refresh encounter HP on party wipe; three regression checks.

## v0.8.11 completed
- Legacy zero-cost dungeon abilities and defeated-enemy healing threat safeguards; three regression checks.

## v0.8.12 completed
- Exact arrival snapping in dungeon movement; two regression checks.

## v0.8.13 completed
- Guard fixed-step clock against invalid timing inputs; six regression checks.

## v0.8.14 completed
- Single-pass dungeon threat selection; four regression checks added. Browser verification pending.

## v0.8.15 completed
- Match dungeon threat eligibility to positive health; added invalid-health regression coverage.

## v0.8.16 completed
- Single-pass healing target selection; three regression checks added.

## v0.8.17 completed
- Exact full-step dungeon movement arrival; added regression coverage. Browser verification pending.

## v0.8.18 completed
- Guard dungeon movement timing and speed; five regression checks. Browser verification pending.

## v0.8.19 completed
- Guard world navigation inputs; six regression checks. Browser verification pending.

## v0.8.20 completed
- Exact world navigation arrival and waypoint snapping; two regression checks.

## v0.8.21 completed
- Replace repeated A* frontier sorting with linear minimum selection; two regression checks. Browser profiling pending.

## v0.8.22 completed
- Reject non-finite direct pathfinding coordinates before grid searches; add four regression checks. Browser verification pending.

## v0.8.23 completed
- Reject non-finite coordinates in direct nearest-cell lookup; add four regression checks. Browser verification pending.

## v0.8.24 completed — 2026-12-16
- Consume remaining movement budget across waypoints and report arrival in the same tick; add three regression checks. 101 regression checks passed in combined JavaScript sources; browser verification pending.

## v0.8.25 completed — 2026-12-17
- Respect the movement budget even within the 0.12-unit arrival tolerance; prevent short-step overshoot at destinations and intermediate waypoints. Added three regression checks. Combined JavaScript regression suite passed; browser verification pending.

## v0.8.26 completed — 2026-12-17
- Reject overflowing movement budgets before planning routes or moving actors; normal navigation recovers after invalid input. Added two regression checks; browser verification pending.

## v0.8.27 completed — 2026-12-17
- Reject overflowing actor coordinate magnitude before route planning; two regression checks. Combined regression suite: 108 checks passed; browser verification pending.

## v0.8.28 completed — 2026-12-17
- Bound obstacle refresh loops to the playable grid; two targeted regression checks passed. Full suite and browser verification pending.

## v0.8.29 completed — 2026-12-17
- Filter invalid and out-of-world road edits; two new regression checks. Combined JavaScript suite: 112 checks passed. Browser verification pending.

## v0.8.30 completed — 2026-12-17
- Guard dungeon movement before snapping, including invalid coordinates and overflowing budgets; four new regression checks. Browser verification pending.

## v0.8.31 completed — 2026-12-17
- Respect movement budget even for sub-millimetre dungeon arrivals; prevent premature snapping. Two regression checks. Combined JavaScript suite: 118 checks passed; browser verification pending.

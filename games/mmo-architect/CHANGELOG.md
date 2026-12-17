# Changelog

## v0.8.31 — 2026-12-17
- Respect movement budget even for sub-millimetre dungeon arrivals; prevent premature snapping. Two regression checks.

## v0.8.30 — 2026-12-17
- Validate dungeon movement inputs before arrival snapping; reject invalid coordinates and overflowing movement budgets. Added four regression checks.

## v0.8.29 — 2026-12-17
- Ignore invalid and out-of-world road edits when refreshing navigation costs; retain valid boundary roads. Added two regression checks.

## v0.8.28 — 2026-12-17
- Clip building obstacle refresh to world bounds and ignore non-finite building coordinates, preventing unbounded loops on malformed positions. Added two regression checks.

## v0.8.27 — 2026-12-17
- Reject actor coordinates whose combined magnitude overflows before route planning; add two regression checks for rejection and recovery.

## v0.8.26 — 2026-12-17
- Reject overflowing movement budgets before planning routes or moving actors; normal navigation recovers after invalid input.

## v0.8.25 — 2026-12-17
- Respect the movement budget even within the 0.12-unit arrival tolerance; prevent short-step overshoot at destinations and intermediate waypoints. Added three regression checks.

## v0.8.24 — 2026-12-16
- Consume remaining movement budget across waypoints and report arrival in the same tick; add three regression checks.

## v0.8.23 — 2026-12-16
- Reject non-finite coordinates in direct nearest-cell lookup; add four regression checks.

## v0.8.22 — 2026-12-16
- Reject non-finite direct pathfinding coordinates before grid searches; add four regression checks.

## v0.8.21 — 2026-12-15
- Select the lowest-cost A* frontier node without sorting the entire frontier on each expansion.
- Added weighted-road and same-cell regression checks.

## v0.8.20 — 2026-12-15
- Snap world navigation arrivals and full waypoint steps to exact coordinates.
- Added two regression checks.

## v0.8.19 — 2026-12-15
- Reject invalid world navigation coordinates, timing and speed before modifying actors or cached routes.
- Added six regression checks.

## v0.8.18 — 2026-12-15
- Prevent invalid or non-positive dungeon movement timing and speed from corrupting positions or moving actors backwards.
- Added five regression checks.

## v0.8.17 — 2026-12-15
- Snap full-step dungeon movement arrivals exactly to their destination, avoiding floating-point residuals.
- Added regression coverage for exact arrival.

## v0.8.16 — 2026-12-15
- Select dungeon healing targets in one pass, preserving health-ratio priority, range and ties.
- Added three regression checks; browser verification pending.

## v0.8.15 — 2026-12-15
- Exclude characters with missing or invalid health from dungeon threat selection, matching the living-party filter.
- Added regression coverage for invalid health.

## v0.8.14 — 2026-12-15
- Select dungeon enemy targets in one pass without allocating or sorting a party array; preserve threat ties and skip defeated players.
- Added four regression checks; browser verification pending.

## v0.8.13 — 2026-12-15
- Ignore invalid or non-positive simulation timing inputs so a bad frame cannot poison the fixed-step clock.
- Added six regression checks; browser verification pending.

## v0.8.12 — 2026-12-15
- Snap sub-millimetre dungeon movement arrivals to the exact destination instead of leaving residual offsets.
- Added two movement regression checks; browser verification pending.

## v0.8.11 — 2026-12-15
- Zero-mana dungeon abilities work correctly for legacy characters without a mana field; avoid writing invalid mana values.
- Healing threat no longer accumulates on defeated enemies.
- Added three regression checks; browser verification pending.

## v0.8.10 — 2026-12-15
- Dungeon combat damage events and threat now reflect actual remaining target health instead of overkill.
- Refresh encounter health even when the entire party is defeated.
- Added three regression checks; browser verification pending.

## v0.8.9 — 2026-12-15
- Fixed dungeon monsters stalling at long range or during attack cooldowns.
- Boss shockwaves skip defeated characters.
- Added regression checks for pursuit and cooldown enforcement. Browser verification pending.

## v0.8.8 — 2026-12-14
- Fixed stale navigation routes after external actor relocation, including teleports or respawns that retain a destination.
- Normal movement retains cached routes; external displacement greater than half a grid cell triggers replanning.
- Added three navigation regression checks. Browser verification pending.

## v0.8.7 — 2026-12-14
- Optimised navigation destination lookup: reuse resolved destinations for unchanged targets and map revisions.
- Walkable cells bypass the 121-cell nearest search; obstacle edits and changed targets invalidate cached routes.
- Added four navigation regression checks. No save format changes; browser performance measurement pending.

## v0.8.6 — 2026-12-14
- Added retention dashboard with recent departures, churn reasons, account growth and satisfaction by player segment.
- Persist daily account snapshots and departure history in existing saves.
- Added retention regression checks. Historical data starts at upgrade; browser verification pending.

## v0.8.5 — 2026-12-14
- Added business loans of £500, £1000 and £2500 with £5000 outstanding debt limit.
- Added voluntary principal repayments and daily interest of 1%, charged as operating expense.
- Finance panel reports cash, debt, interest and principal repaid; borrowing is not revenue.
- Added finance regression checks. No mandatory repayment schedule or bankruptcy mechanics yet; browser verification pending.

## v0.8.4 — 2026-12-14
- Added social media, creator sponsorship and launch marketing campaigns with different budgets and durations.
- Campaigns increase awareness and track visits, net new accounts and cost per account during their active window.
- Added campaign history, spending and regression checks.
- Limitations: window-based attribution includes organic traffic; browser verification pending.

## v0.8.3 — 2026-12-14
- Added independent designer, QA, platform and marketing departments with hiring, dismissal and daily payroll.
- Designers and QA improve simulated quality; marketing improves awareness; platform engineers reduce estimated latency.
- Existing developers and support agents remain separate.
- Added specialist regression checks. Browser verification pending; QA does not automatically repair code.

## v0.8.2 — 2026-12-14
- Added four infrastructure reliability tiers with upgrade and downgrade controls.
- Reliability reduces simulated latency and load-related satisfaction penalties at additional operating cost.
- Monthly server cost includes reliability spending.
- Added infrastructure regression checks.
- Limitations: reliability is an abstract load model, not actual outages or additional server capacity. Browser verification pending.

## v0.8.1 — 2026-12-14
- Added customer support tickets from poor reviews and login queue abandonment.
- Hire support agents for £100 each; payroll £20 per agent per game day.
- Agents resolve eight tickets per game day; resolution improves satisfaction, overdue tickets reduce it.
- Added support queue and payroll dashboard and regression checks.
- Limitations: ticket queue capped at 100; support does not automatically fix underlying gameplay issues. Browser verification pending.

## v0.8.0 — 2026-12-14
- Added three simulated rival MMOs with changing quality and pricing.
- Market share now affects new customer conversion.
- Business dashboard shows competitors, estimated market share, projected operating result and cash runway.
- Added market and financial forecast regression checks.
- Limitations: rivals are abstract simulations; forecasts use up to seven recorded days, not guaranteed income. Browser verification pending.

## v0.7.9 — 2026-12-14
- Fixed blocked destination selection: use closest walkable cell instead of first corner.
- Distinguish unreachable routes from completed routes; prevent direct movement through obstacles when no route exists.
- Clear roaming destinations only after arrival.
- Added persistent dependency-free navigation and simulation regression tests.
- Limitations: browser smoke test pending; unreachable activity recovery still needed.

## v0.7.8 — 2026-12-14
- Fixed waypoint stalls and melee formation offsets.
- Added release history dialog and development backlog.
- Tests: navigation movement and rogue combat regression checks; module syntax checks.
- Limitations: browser and deployment verification pending.

## v0.7.7
- Rendering separated from simulation; adaptive resolution and performance metrics.
## v0.7.6
- Guilds, friendships and raids.
## v0.7.5
- Gathering, crafting and equipment market.

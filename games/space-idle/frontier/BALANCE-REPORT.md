# Frontier balance review

## Fixed

The prior market paid a starting bid for an entire sale and then moved the bid down for the whole amount. A pilot could sell a large stock at a high price and rebuy it at a depressed price, even at the same station. Bulk sales now calculate each fill at its declining bid. Buy and sell move along the same price curve in opposite directions. The player keeps all existing inventory, credits and market multipliers.

The automated test covers five base prices, four order sizes and three starting multipliers. It checks both buy–sell and sell–buy for each of the 60 configurations. A separate 100,000-unit fixture verifies that the floor price keeps quote work bounded. Browser tests check selected-market transfers conserve the stack and the ledger totals equal the measured credit movement.

## Other verified invariants

- The dedicated ore hold does not accept general goods.
- Loading, transfer limits, exact-slot equipment replacement, and a shared manufacturing dependency cannot create extra stock.
- An offline production order releases output once in the browser fixture. Queue, timing and mining catch-up have separate unit checks.
- A named vessel can be boarded and returned while the station and active ship totals are conserved.

## Open balance work

No broader assumptions were made about healthy prices, progression speed or player income. The full simulation of starter earnings, capital unlock time, logistics expenses, NPC profitability, production margins and resource scarcity is pending. Cross-region trading remains allowed and was outside the round-trip model.

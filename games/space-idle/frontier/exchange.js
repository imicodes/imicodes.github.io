/* Exchange presentation and bulk-trade execution. The existing save owns balances. */
const FrontierExchange = (() => {
  const MAX_BUY = 9999;
  const nf = new Intl.NumberFormat();
  const formatDate = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });
  const cr = (value) => nf.format(value) + ' CR';
  const e = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
    );
  const isItem = (base, key) => Object.hasOwn(base, key);
  const salePrice = (ask) => Math.max(1, Math.floor(ask * 0.8));

  function purchaseQuote(quantity, budget, multiplier, quote) {
    let units = 0;
    let total = 0;
    let firstPrice = 0;
    let lastPrice = 0;
    while (units < Math.min(quantity, MAX_BUY)) {
      const price = quote(multiplier);
      if (total + price > budget) break;
      total += price;
      lastPrice = price;
      if (units === 0) firstPrice = price;
      multiplier = Math.min(2, multiplier * 1.01);
      units++;
    }
    return { units, total, firstPrice, lastPrice, multiplier };
  }

  function salesQuote(quantity, multiplier, quote) {
    let total = 0;
    let remaining = quantity;
    while (remaining > 0 && multiplier > 0.5) {
      multiplier = Math.max(0.5, multiplier / 1.01);
      total += salePrice(quote(multiplier));
      remaining--;
    }
    return { total: total + remaining * salePrice(quote(multiplier)), multiplier };
  }

  function execute(api, key, side, quantity) {
    const state = api.state();
    if (!state.docked || !isItem(api.base, key) || !Number.isSafeInteger(quantity) || quantity < 1)
      return false;
    const priceKey = state.loc + ':' + key;
    const multiplier = state.prices[priceKey] || 1;
    if (side === 'buy') {
      if (!api.buyable(key) || quantity > MAX_BUY) return false;
      const quote = purchaseQuote(quantity, state.credits, multiplier, (m) =>
        api.price(key, state.loc, m),
      );
      if (quote.units !== quantity) return false;
      state.credits -= quote.total;
      api.add(key, quantity);
      state.prices[priceKey] = quote.multiplier;
      api.record(key, quantity, quote.total / quantity, 'Buy', quote.total);
    } else if (side === 'sell') {
      if (api.own(key) < quantity) return false;
      const quote = salesQuote(quantity, multiplier, value => api.price(key, state.loc, value));
      state.credits += quote.total;
      api.add(key, -quantity);
      state.prices[priceKey] = quote.multiplier;
      api.record(key, quantity, quote.total / quantity, 'Sell', quote.total);
    } else return false;
    return true;
  }

  function chart(history) {
    if (!history.length)
      return '<p class="exchange-empty">No completed trades for this item at this station.</p>';
    const x0 = 85,
      x1 = 610,
      y0 = 18,
      y1 = 145;
    const first = history[0].t;
    const last = history.at(-1).t;
    const timeSpan = last - first;
    const hi = Math.max(...history.map((row) => row.p));
    const lo = Math.min(...history.map((row) => row.p));
    const axisLow = Math.max(0, Math.floor(lo) - Math.max(1, Math.ceil((hi - lo) * 0.12)));
    const axisHigh = Math.ceil(hi) + Math.max(1, Math.ceil((hi - lo) * 0.12));
    const x = (t) => (timeSpan ? x0 + ((t - first) / timeSpan) * (x1 - x0) : (x0 + x1) / 2);
    const y = (p) => y1 - ((p - axisLow) / (axisHigh - axisLow)) * (y1 - y0);
    const tickCount = Math.min(4, axisHigh - axisLow + 1);
    const horizontal = Array.from({ length: tickCount }, (_, i) => {
      const mark = Math.round(axisLow + (i * (axisHigh - axisLow)) / (tickCount - 1));
      const at = y(mark);
      return (
        '<path d="M' +
        x0 +
        ' ' +
        at +
        'H' +
        x1 +
        '"/><text x="76" y="' +
        (at + 4) +
        '" text-anchor="end">' +
        nf.format(mark) +
        '</text>'
      );
    }).join('');
    const dates =
      timeSpan >= 60000
        ? [
            { time: first, x: x0, align: 'start' },
            { time: first + timeSpan / 2, x: (x0 + x1) / 2, align: 'middle' },
            { time: last, x: x1, align: 'end' },
          ]
        : timeSpan >= 1000
          ? [
              { time: first, x: x0, align: 'start' },
              { time: last, x: x1, align: 'end' },
            ]
          : [{ time: first, x: (x0 + x1) / 2, align: 'middle' }];
    return (
      '<div class="exchange-plot"><p>Credits per unit</p><svg viewBox="0 0 640 178" aria-label="Historical executed unit prices by local time" role="img">' +
      '<g class="exchange-axis">' +
      horizontal +
      '<path d="M' +
      x0 +
      ' ' +
      y0 +
      'V' +
      y1 +
      'H' +
      x1 +
      '"/>' +
      dates
        .map(
          (tick) =>
            '<text x="' +
            tick.x +
            '" y="167" text-anchor="' +
            tick.align +
            '">' +
            e(formatDate.format(tick.time)) +
            '</text>',
        )
        .join('') +
      '</g>' +
      ['Buy', 'Sell']
        .map((side) => {
          const points = history.filter((row) => row.side === side);
          return (
            '<g class="exchange-' +
            side.toLowerCase() +
            '"><polyline points="' +
            points.map((row) => x(row.t) + ',' + y(row.p)).join(' ') +
            '"/>' +
            points
              .map(
                (row) =>
                  '<circle cx="' +
                  x(row.t) +
                  '" cy="' +
                  y(row.p) +
                  '" r="4"><title>' +
                  side +
                  ' ' +
                  e(cr(Math.round(row.p * 100) / 100)) +
                  ' per unit on ' +
                  e(formatDate.format(row.t)) +
                  '</title></circle>',
              )
              .join('') +
            '</g>'
          );
        })
        .join('') +
      '</svg><p class="exchange-legend"><span>● Purchases</span><span>● Sales</span></p></div>'
    );
  }

  function install(api) {
    let selected = Object.keys(api.base)[0];
    let mounted;
    let search = '';
    let filter = 'All';
    let drawKey = '';
    let page='Trade', sort='Name';

    function category(key) {
      if (
        Object.hasOwn(api.ores, key) ||
        Object.values(api.ores).some(([material]) => key === material)
      )
        return 'Resources';
      if (Object.hasOwn(api.ships, key)) return 'Ships';
      if (Object.hasOwn(api.modules, key) || key === 'Missile Ammo') return 'Equipment';
      return 'Components';
    }

    function order(side, amount) {
      if (!execute(api, selected, side, amount)) return;
      api.save();
      api.render();
    }

    function mount(host) {
      if (mounted === host) return;
      mounted = host;
      drawKey = '';
      host.innerHTML =
        '<header class="exchange-head"><div><p>COMMERCE / REGIONAL EXCHANGE</p><h2>Market terminal</h2></div><span data-exchange-local></span></header>' +
        '<div class="exchange-layout"><section class="exchange-catalogue"><label>Find an item<input type="search" maxlength="80" placeholder="Search the exchange" data-exchange-search></label>' +
        '<label>Category<select data-exchange-filter><option>All</option><option>Resources</option><option>Components</option><option>Equipment</option><option>Ships</option><option>Owned</option></select></label><label>Sort<select data-exchange-sort><option>Name</option><option>Price</option><option>Stock</option></select></label><div class="exchange-items" data-exchange-list></div></section>' +
        '<section class="exchange-detail"><div data-exchange-quote></div><label>Quantity<input type="number" inputmode="numeric" min="1" step="1" max="9999" value="1" data-exchange-quantity></label>' +
        '<div class="exchange-presets"><button data-exchange-qty="1">1</button><button data-exchange-qty="10">10</button><button data-exchange-qty="100">100</button><button data-exchange-qty="1000">1,000</button><button data-exchange-qty="owned">Owned</button></div><div class="exchange-actions"><button type="button" data-exchange-buy></button><button type="button" data-exchange-sell></button><button type="button" data-exchange-sell-all>Sell all</button></div>' +
        '<p data-exchange-validation aria-live="polite"></p><nav class="exchange-pages"><button data-exchange-page="Trade">Trade overview</button><button data-exchange-page="Regions">Regional prices</button><button data-exchange-page="History">Trade history</button></nav><div data-exchange-research></div></section></div>';
      const input = host.querySelector('[data-exchange-search]');
      const select = host.querySelector('[data-exchange-filter]');
      const quantity = host.querySelector('[data-exchange-quantity]');
      input.value = search;
      select.value = filter;
      const sorting=host.querySelector('[data-exchange-sort]');sorting.value=sort;sorting.addEventListener('change',()=>{sort=sorting.value;refresh(host);});
      input.addEventListener('input', () => {
        search = input.value;
        refresh(host);
      });
      select.addEventListener('change', () => {
        filter = select.value;
        refresh(host);
      });
      quantity.addEventListener('input', () => refresh(host));
      host.addEventListener('click', (event) => {
        if (window.frontierPaused) return;
        const button = event.target.closest('button');
        if (!button) return;
        if(button.dataset.exchangePage){page=button.dataset.exchangePage;refresh(host);return;}
        if(button.dataset.exchangeQty){quantity.value=String(button.dataset.exchangeQty==='owned'?Math.max(1,Math.min(MAX_BUY,api.own(selected))):Number(button.dataset.exchangeQty));refresh(host);return;}
        if (button.dataset.exchangeItem) {
          const item = button.dataset.exchangeItem;
          if (!isItem(api.base, item)) return;
          selected = item;
          quantity.value = '1';
          refresh(host);
          host.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
        } else if (button.hasAttribute('data-exchange-buy')) order('buy', quantity.valueAsNumber);
        else if (button.hasAttribute('data-exchange-sell')) order('sell', quantity.valueAsNumber);
        else if (button.hasAttribute('data-exchange-sell-all')) order('sell', api.own(selected));
      });
    }

    function research(location, bid, records, quantity, estimate) {
      const buyable = api.buyable(selected);
      const comparisons = api.regionNames.map((name, group) => {
        const systems = api.systems.flatMap((system, index) =>
          api.region(index) === group ? [{ name: system[0], ask: api.price(selected, index) }] : [],
        );
        const cheapest = systems.reduce((a, b) => (a.ask <= b.ask ? a : b));
        const strongest = systems.reduce((a, b) => (a.ask >= b.ask ? a : b));
        return { name, cheapest, strongest };
      });
      const skill = Math.max(0, api.state().skills.Trade || 0);
      const destinations = comparisons
        .map(({ strongest }) => ({
          name: strongest.name,
          gain: salePrice(strongest.ask) * quantity - estimate.total,
        }))
        .filter((row) => row.gain > 0)
        .sort((a, b) => b.gain - a.gain);
      const rows = comparisons
        .map(
          (row) =>
            '<tr><th scope="row">' +
            e(row.name) +
            '</th><td data-exchange-column="Lowest ask">' +
            e(row.cheapest.name) +
            ' · ' +
            cr(row.cheapest.ask) +
            '</td><td data-exchange-column="Highest bid">' +
            e(row.strongest.name) +
            ' · ' +
            cr(salePrice(row.strongest.ask)) +
            '</td></tr>',
        )
        .join('');
      const history = records
        .filter(
          (row) =>
            row.k === selected &&
            row.loc === location &&
            Number.isFinite(row.p) &&
            Number.isFinite(row.t),
        )
        .slice(0, 25)
        .reverse();
      const ledger = history
        .slice()
        .reverse()
        .map(
          (row) =>
            '<tr><td>' +
            e(formatDate.format(row.t)) +
            '</td><td>' +
            e(row.side) +
            '</td><td>' +
            nf.format(row.q) +
            '</td><td>' +
            cr(Math.round(row.total ?? row.p * row.q)) +
            '</td></tr>',
        )
        .join('');
      const localCost = estimate.total - bid * quantity;
      const opportunities =
        buyable && destinations.length
          ? '<h4>Estimated resale profit for ' +
            nf.format(quantity) +
            '</h4><ul class="exchange-opportunities">' +
            destinations
              .slice(0, 1 + skill)
              .map(
                (row) =>
                  '<li><span>' + e(row.name) + '</span><strong>+' + cr(row.gain) + '</strong></li>',
              )
              .join('') +
            '</ul>'
          : '<p>No profitable resale quote for this order.</p>';
      return (
        '<section class="exchange-research"><h3>Regional price comparison</h3>' +
        opportunities +
        '<p>Local round-trip cost is ' +
        cr(localCost) +
        ' for ' +
        nf.format(quantity) +
        '. Remote quotes are simulated. Travel and later price changes can affect profit.</p>' +
        '<div class="exchange-table-wrap exchange-regions"><table><thead><tr><th scope="col">Region</th><th scope="col">Lowest simulated ask</th><th scope="col">Highest simulated bid</th></tr></thead><tbody>' +
        rows +
        '</tbody></table></div></section>' +
        '<section class="exchange-research"><h3>Executed trades</h3><p>Actual transactions at ' +
        e(api.stationNames[location]) +
        '. Up to 25 recent trades.</p>' +
        chart(history) +
        (ledger
          ? '<div class="exchange-table-wrap"><table><thead><tr><th>Local time</th><th>Side</th><th>Units</th><th>Total</th></tr></thead><tbody>' +
            ledger +
            '</tbody></table></div>'
          : '') +
        '</section>'
      );
    }

    function refresh(host) {
      if (!host) return;
      mount(host);
      const state = api.state();
      const current = host.querySelector('[data-exchange-quantity]').valueAsNumber;
      const valid = Number.isSafeInteger(current) && current > 0 && current <= MAX_BUY;
      const number = valid ? current : 1;
      const records = api.history();
      const ask = api.price(selected);
      const multiplier = state.prices[state.loc + ":" + selected] || 1;
      const askAt = value => api.price(selected, state.loc, value);
      const bid = salesQuote(1, multiplier, askAt).total;
      const owned = api.own(selected);
      const key = JSON.stringify([
        selected,
        search,
        filter, page, sort,
        state.loc,
        state.credits,
        state.prices,
        state.skills.Trade,
        api.inventory(),
        valid,
        number,
        records,
      ]);
      if (drawKey === key) return;
      drawKey = key;
      host.querySelector('[data-exchange-local]').textContent =
        api.stationNames[state.loc] + ' · ' + cr(state.credits);
      const oldFocus = document.activeElement?.dataset.exchangeItem;
      const matching = Object.keys(api.base).filter(
        (item) =>
          item.toLowerCase().includes(search.trim().toLowerCase()) &&
          (filter === 'All' || (filter === 'Owned' ? api.own(item) > 0 : category(item) === filter)),
      );
      matching.sort((a,b)=>sort==='Price'?api.price(a)-api.price(b):sort==='Stock'?api.own(b)-api.own(a):a.localeCompare(b));
      const list = host.querySelector('[data-exchange-list]');
      const listHtml =
        matching
          .map(
            (item) =>
              '<button type="button" data-exchange-item="' +
              e(item) +
              '" aria-pressed="' +
              (item === selected) +
              '"><strong>' +
              e(item) +
              '</strong><span>' +
              cr(api.price(item)) +
              '</span><small>' +
              e(category(item)) +
              ' · ' +
              nf.format(api.own(item)) +
              ' stored</small></button>',
          )
          .join('') || '<p>No matching items.</p>';
      if (list.innerHTML !== listHtml && list.dataset.list !== listHtml) {
        const scroll=list.scrollTop;list.innerHTML = listHtml;list.scrollTop=scroll;
        list.dataset.list = listHtml;
        if (oldFocus)
          [...list.querySelectorAll('button')]
            .find((el) => el.dataset.exchangeItem === oldFocus)
            ?.focus({ preventScroll: true });
      }
      const buyable = api.buyable(selected);
      const estimate = purchaseQuote(number, Infinity, multiplier, (m) =>
        api.price(selected, state.loc, m),
      );
      const quote = host.querySelector('[data-exchange-quote]');
      const quoteHtml =
        '<h3>' +
        e(selected) +
        '</h3><p>Simulated local quote · ' +
        nf.format(owned) +
        ' in station storage</p><dl><div><dt>Ask</dt><dd>' +
        cr(ask) +
        '</dd></div><div><dt>Bid</dt><dd>' +
        cr(bid) +
        '</dd></div><div><dt>Spread</dt><dd>'+cr(ask-bid)+'</dd></div><div><dt>Local stock</dt><dd>'+nf.format(owned)+'</dd></div></dl>' + (api.shipViewerButton?.(selected) || '');
      if (quote.dataset.renderKey !== quoteHtml) {
        quote.innerHTML = quoteHtml;
        quote.dataset.renderKey = quoteHtml;
      }
      const buy = host.querySelector('[data-exchange-buy]');
      buy.disabled = !valid || !buyable || state.credits < estimate.total;
      buy.textContent = 'Buy ' + nf.format(number) + ' · ' + cr(estimate.total);
      const sell = host.querySelector('[data-exchange-sell]');
      sell.disabled = !valid || owned < number;
      sell.textContent = 'Sell ' + nf.format(number) + ' · ' + cr(salesQuote(number, multiplier, askAt).total);
      const sellAll = host.querySelector('[data-exchange-sell-all]');
      sellAll.disabled = !owned;
      sellAll.textContent = 'Sell all · ' + cr(salesQuote(owned, multiplier, askAt).total);
      host.querySelector('[data-exchange-validation]').textContent = !valid
        ? 'Enter a whole quantity from 1 to 9,999.'
        : !buyable
          ? 'This item can only be sold here.'
          : estimate.lastPrice !== estimate.firstPrice
            ? 'Buy price changes from ' +
              cr(estimate.firstPrice) +
              ' to ' +
              cr(estimate.lastPrice) +
              ' per unit as the order fills.'
            : '';
      host.querySelectorAll('[data-exchange-page]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.exchangePage===page)));
      const researchHost=host.querySelector('[data-exchange-research]');researchHost.innerHTML = research(
        state.loc,
        bid,
        records,
        number,
        estimate,
      );
      const sections=researchHost.querySelectorAll('.exchange-research');if(sections[0])sections[0].hidden=page==='History';if(sections[1])sections[1].hidden=page==='Regions';
    }
    return {
      refresh,
      select(key) {
        if (!isItem(api.base, key)) return;
        selected = key;
        search = '';
        filter = 'All';
        const host = document.getElementById('exchangeV5');
        const query = host?.querySelector('[data-exchange-search]');
        const category = host?.querySelector('[data-exchange-filter]');
        if (query) query.value = search;
        if (category) category.value = filter;
      },
    };
  }

  return { install, execute, purchaseQuote, salesQuote };
})();
if (typeof module === 'object') module.exports = FrontierExchange;

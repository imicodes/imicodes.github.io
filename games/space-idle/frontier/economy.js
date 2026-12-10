'use strict';

function price(k, location = s.loc, multiplier = s.prices[location + ':' + k] || 1) {
  const index = Object.keys(base).indexOf(k);
  const regionalRate = 1 + 0.13 * region(location) + 0.18 * Math.sin((index + 1) * (location + 1));
  return Math.max(1, Math.round(base[k] * regionalRate * multiplier));
}

function tradeRecord(k, q, p, side, total = q * p) {
  recordCash(s, side === 'Buy' ? -total : total, side === 'Buy' ? 'Market purchase' : 'Market sale', k, Date.now());
  let h = world.tradeHistory || (world.tradeHistory = []);
  h.unshift({ k, q, p, side, total, loc: s.loc, t: Date.now() });
  h.splice(100);
}

function marketBuyable(k) {
  return (
    !newShips[k] &&
    ![
      'Leviathan',
      'Capital Hull',
      'Capital Drive',
      'Capital Shield',
      'Command Core',
      'Recovered Technology',
      'Ancient Data',
      'Alien Relic',
    ].includes(k)
  );
}

function recordCash(state, amount, category, detail, at) {
  if (!Number.isFinite(amount) || amount === 0) return;
  const ledger = state.cashLedger ||= [];
  ledger.unshift({ amount, category, detail, at, loc: state.loc });
  ledger.splice(200);
}
function cashTotals(ledger, since) {
  return ledger.filter(entry => entry.at >= since).reduce((totals, entry) => {
    if (entry.amount > 0) totals.income += entry.amount;
    else totals.expense -= entry.amount;
    totals.net += entry.amount;
    return totals;
  }, { income: 0, expense: 0, net: 0 });
}
function changeCredits(amount, category, detail = '') {
  s.credits += amount;
  recordCash(s, amount, category, detail, Date.now());
}
if (typeof module === 'object') Object.assign(module.exports, { recordCash, cashTotals });

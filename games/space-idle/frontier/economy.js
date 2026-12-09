'use strict';

function price(k, location = s.loc, multiplier = s.prices[location + ':' + k] || 1) {
  const index = Object.keys(base).indexOf(k);
  const regionalRate = 1 + 0.13 * region(location) + 0.18 * Math.sin((index + 1) * (location + 1));
  return Math.max(1, Math.round(base[k] * regionalRate * multiplier));
}

function tradeRecord(k, q, p, side, total = q * p) {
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

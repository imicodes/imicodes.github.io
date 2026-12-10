'use strict';

function req(k) {
  return Object.fromEntries(
    Object.entries(recipes[k][0]).map(([m, v]) => [
      m,
      Math.max(1, Math.ceil(v * (1 - (s.bp[k]?.me || 0) * 0.05))),
    ]),
  );
}
const buildQty = {};
function batchQty(k) {
  return buildQty[k] || 1;
}
function batchReq(k, q = batchQty(k)) {
  return Object.fromEntries(Object.entries(req(k)).map(([m, v]) => [m, v * q]));
}
function buildMax(k) {
  return Math.min(999, ...Object.entries(req(k)).map(([m, v]) => Math.floor(own(m) / v)));
}
function buildTime(k, q) {
  return (
    Math.max(
      5,
      recipes[k][1] *
        (1 -
          s.bp[k].te * 0.08 -
          s.skills.Industry * 0.03 -
          Math.min(0.2, (world.outposts[s.loc]?.level || 0) * 0.03)),
    ) * q
  );
}
function orders() {
  return s.production || (s.production = []);
}
function productionPlan(k, q) {
  const stock = { ...(s.docked ? store().items : s.cargo) },
    reserved = {},
    made = {},
    missing = {},
    blueprints = new Set(),
    steps = [];
  function take(m, n) {
    let a = Math.min(n, made[m] || 0);
    made[m] = (made[m] || 0) - a;
    n -= a;
    a = Math.min(n, stock[m] || 0);
    stock[m] = (stock[m] || 0) - a;
    if (a > 0) reserved[m] = (reserved[m] || 0) + a;
    return n - a;
  }
  function need(m, n, root = false) {
    if (!root) n = take(m, n);
    if (!n) return;
    if (recipes[m]) {
      if (!s.bp[m]) blueprints.add(m);
      const inputs = Object.fromEntries(Object.entries(req(m)).map(([x, v]) => [x, v * n]));
      for (const [x, v] of Object.entries(inputs)) need(x, v);
      steps.push({
        item: m,
        q: n,
        inputs,
        output: m,
        count: n,
        seconds:
          Math.max(5, recipes[m][1] * (1 - (s.bp[m]?.te || 0) * 0.08 - s.skills.Industry * 0.03)) * n,
        type: 'build',
      });
      return;
    }
    const ore = Object.entries(ores).find(([o, [x]]) => x === m);
    if (ore) {
      const [o, [x, y]] = ore,
        batches = Math.ceil(n / y);
      need(o, batches * 10);
      steps.push({
        item: o,
        q: batches,
        inputs: { [o]: batches * 10 },
        output: m,
        count: batches * y,
        seconds: 0,
        type: 'refine',
      });
      made[m] = (made[m] || 0) + batches * y - n;
    } else missing[m] = (missing[m] || 0) + n;
  }
  need(k, q, true);
  return {
    steps,
    reserved,
    missing,
    blueprints: [...blueprints],
    seconds: steps.reduce((a, b) => a + b.seconds, 0),
  };
}
function orderStock(o) {
  return (s.stations[o.station] || (s.stations[o.station] = { items: {}, ships: {} })).items;
}
function releaseOrder(o) {
  const st = orderStock(o);
  for (const [m, v] of Object.entries(o.stock)) if (v > 0) st[m] = (st[m] || 0) + v;
  o.stock = {};
}
// Continue from saved deadlines, with a work limit per simulation pass.
const productionStepsPerPass = 256;
function runProduction(now, laneAvailable = 0) {
  if (busy('build')) return;
  let completedSteps = 0;
  for (const o of orders()) {
    if (o.status === 'done' || o.status === 'cancelled') continue;
    if (o.status === 'paused') return;
    while (o.index < o.steps.length) {
      const step = o.steps[o.index];
      if (!o.end) {
        o.end = Math.max(o.ready ?? now, laneAvailable) + step.seconds * 1000;
        o.status = 'running';
      }
      // Save the next deadline before yielding so the next pass retains offline time.
      if (o.end > now || completedSteps === productionStepsPerPass) return;
      if (
        Object.entries(step.inputs).some(([material, quantity]) => (o.stock[material] || 0) < quantity)
      ) {
        o.status = 'paused';
        o.error = 'Reserved material mismatch';
        return;
      }
      for (const [material, quantity] of Object.entries(step.inputs)) o.stock[material] -= quantity;
      o.stock[step.output] = (o.stock[step.output] || 0) + step.count;
      if (step.type === 'build') s.xp += 8 * step.q;
      note((step.type === 'build' ? 'Manufactured ' : 'Refined ') + step.count + ' × ' + step.output);
      laneAvailable = o.ready = o.end;
      o.end = 0;
      o.index++;
      completedSteps++;
    }
    releaseOrder(o);
    o.status = 'done';
    note('Production complete: ' + o.q + ' × ' + o.item);
  }
}
function productionActive() {
  return orders().some((o) => !['done', 'cancelled'].includes(o.status));
}
function productionPanel() {
  return (
    '<div class="panel"><h3>Production queue</h3>' +
    (orders()
      .slice(-20)
      .map(
        (o) =>
          '<p><strong>' +
          o.q +
          ' × ' +
          o.item +
          '</strong> · ' +
          stationNames[o.station] +
          ' · ' +
          o.status +
          ' · ' +
          o.index +
          '/' +
          o.steps.length +
          ' steps' +
          (o.end ? ' · ' + Math.max(0, Math.ceil((o.end - Date.now()) / 1000)) + 's' : '') +
          '</p>' +
          (!['done', 'cancelled'].includes(o.status)
            ? '<details><summary>Production steps</summary>' +
              o.steps
                .map(
                  (j, i) =>
                    '<p>' +
                    (i < o.index ? '✓ ' : i === o.index ? '→ ' : '• ') +
                    j.type +
                    ' ' +
                    j.q +
                    ' × ' +
                    j.item +
                    '</p>',
                )
                .join('') +
              '</details>' +
              button(
                o.status === 'paused' ? 'Resume' : 'Pause',
                (o.status === 'paused' ? 'presume:' : 'ppause:') + o.id,
              ) +
              button('Cancel', 'pcancel:' + o.id)
            : ''),
      )
      .join('') || 'No production orders') +
    '</div>'
  );
}
function planPanel(k) {
  const p = productionPlan(k, batchQty(k)),
    ok = !Object.keys(p.missing).length && !p.blueprints.length;
  return (
    '<details class="production-plan" data-recipe="plan-' +
    k +
    '" ' +
    (openRecipes.has('plan-' + k) ? 'open' : '') +
    '><summary>Plan full production →</summary><p>' +
    p.steps.length +
    ' steps · ' +
    Math.ceil(p.seconds) +
    's total</p><p>Reserve: ' +
    (Object.entries(p.reserved)
      .filter(([m, v]) => v)
      .map(([m, v]) => m + ' × ' + v)
      .join(', ') || 'None') +
    '</p><p>Missing materials: ' +
    (Object.entries(p.missing)
      .map(([m, v]) => m + ' × ' + v)
      .join(', ') || 'None') +
    '</p><p>Missing blueprints: ' +
    (p.blueprints.join(', ') || 'None') +
    '</p>' +
    p.steps.map((j) => '<small>' + j.type + ' ' + j.q + ' × ' + j.item + '</small><br>').join('') +
    '<p class="plan-status">' +
    (!s.docked
      ? 'Dock at a station to queue this order.'
      : !ok
        ? 'Cannot queue yet: obtain the missing materials and blueprints listed above.'
        : 'Ready to queue — all requirements available.') +
    '</p>' +
    button('Queue full production', 'pqueue:' + k, !s.docked || !ok) +
    '</details>'
  );
}

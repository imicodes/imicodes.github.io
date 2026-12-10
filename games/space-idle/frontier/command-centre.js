'use strict';

const commandNoticeLimit = 80;
function recordCommandNotice(state, message, category, target = '', at = Date.now()) {
  const history = Array.isArray(state.commandNotices) ? state.commandNotices : (state.commandNotices = []);
  const id = (Number.isSafeInteger(history[0]?.id) ? history[0].id : 0) + 1;
  history.unshift({ id, message, category, target, at, read: false });
  history.splice(commandNoticeLimit);
}

function quotedStock(items, valueOf) {
  return Object.entries(items || {}).reduce((total, [item, quantity]) => {
    const value = valueOf(item);
    return total + (Number.isFinite(value) && Number.isFinite(quantity) && quantity > 0 ? value * quantity : 0);
  }, 0);
}

if (typeof module === 'object') module.exports = { recordCommandNotice, quotedStock };

function recordFacilityRun(state, facility, recipe, cycles, cost, at) {
  const runs = state.facilityRuns ||= [];
  const units = cycles * facility.level;
  runs.unshift({ at, loc: facility.loc, type: facility.type, cycles, cost,
    inputs: Object.fromEntries(Object.entries(recipe.inputs).map(([item, quantity]) => [item, quantity * units])),
    output: { [recipe.output]: recipe.quantity * units } });
  runs.splice(120);
}

function summarizeFacilityRuns(runs, since) {
  const materials = new Map();
  let cost = 0;
  for (const run of runs) {
    if (run.at < since) continue;
    cost += run.cost;
    for (const [side, index] of [['inputs', 0], ['output', 1]]) {
      for (const [item, amount] of Object.entries(run[side])) {
        if (!materials.has(item)) materials.set(item, [0, 0]);
        materials.get(item)[index] += amount;
      }
    }
  }
  return { cost, materials: [...materials] };
}

if (typeof module === 'object') Object.assign(module.exports, { recordFacilityRun, summarizeFacilityRuns });

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require(process.env.FRONTIER_PLAYWRIGHT || 'playwright');
const root = path.resolve(__dirname, '../../../..');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const name = new URL(req.url, 'http://localhost').pathname;
  const file = path.resolve(root, '.' + (name.endsWith('/') ? name + 'index.html' : name));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ executablePath: process.env.FRONTIER_BROWSER || undefined });
  try {
    const profiles = process.env.FRONTIER_MATRIX
      ? [[360,780],[390,844],[430,932],[768,1024],[1024,768],[1366,768],[1920,1080],[2560,1440],[3440,1440]]
      : [[390,820],[1366,820]];
    for (const [width, height] of profiles) {
      const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 768, hasTouch: width <= 1024 });
      const errors = [], requiredFailures = [], loaded = [];
      page.on('response', response => {
        const asset = new URL(response.url());
        if (asset.hostname !== '127.0.0.1') return;
        if (response.status() >= 400 && !asset.pathname.endsWith('favicon.ico')) requiredFailures.push(asset.pathname);
        loaded.push(asset.pathname);
      });
      page.on('pageerror', e => errors.push(e.message));
      await page.goto('http://127.0.0.1:' + server.address().port + '/games/space-idle/frontier/', { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => typeof window.frontierState === 'function');
      for (const tab of ['Command', 'Station', 'Fitting', 'Hangar', 'Industry', 'Refinery', 'Market', 'Skills', 'Galaxy', 'Operations', 'Career', 'Finance']) {
        await page.evaluate(tab => {
          const button = document.querySelector('#nav [data-tab="' + tab + '"]');
          if (!button) throw Error('Missing workspace ' + tab);
          button.click();
        }, tab);
        await page.waitForFunction(tab => window.frontierState().view === tab, tab);
        assert.ok(await page.locator('#view').textContent());
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), tab + ' overflows at ' + width);
      }
      assert.ok(!loaded.some(url => /rendering\.js|three\.module|\.glb$/.test(url)), 'Optional 3D assets loaded during management');
      if (width === 390) {
        await page.locator('#frontierMobile').getByRole('button', { name: 'Fleet', exact: true }).tap();
        await page.locator('#frontierSections').getByRole('button', { name: 'Fitting', exact: true }).tap();
        await page.waitForFunction(() => frontierState().view === 'Fitting');
      }
      const exercise = width === 390 || width === 1366;
      if (exercise && await page.locator('#objectInfo').count()) {
        await page.evaluate(() => openUniversalSearch());
        await page.locator('#universalQuery').fill('ferrite');
        const item = page.locator('[data-object-info="Items:Ferrite"]');
        await item.click();
        await page.getByRole('dialog', { name: 'Ferrite' }).waitFor();
        await page.getByRole('button', { name: 'View market' }).click();
        await page.waitForFunction(() => frontierState().view === 'Market');
        assert.match(await page.locator('[data-exchange-quote]').textContent(), /Ferrite/);
        await page.evaluate(() => {
          note('Manufactured 1 × Hull', 'Industry', 'Hull');
          document.querySelector('#nav [data-tab="Command"]').click();
        });
        await page.getByRole('heading', { name: 'Notifications · 1 unread' }).waitFor();
        await page.locator('[data-a="noticeopen:1"]').click();
        await page.getByRole('heading', { name: 'Hull', exact: true }).waitFor();
        await page.evaluate(() => document.querySelector('#nav [data-tab="Command"]').click());
        await page.getByRole('heading', { name: 'Notifications · 0 unread' }).waitFor();
        if (process.env.FRONTIER_SCREENSHOTS) {
          await fs.promises.mkdir(process.env.FRONTIER_SCREENSHOTS, { recursive: true });
          await page.screenshot({ path: path.join(process.env.FRONTIER_SCREENSHOTS, 'command-' + width + '.png') });
        }
      }
      if (exercise && await page.evaluate(() => typeof assetRows === 'function')) {
        await page.evaluate(() => {
          store().items.Ferrite = 100;
          document.querySelector('#nav [data-tab="Station"]').click();
        });
        await page.getByRole('button', { name: 'Item hangar', exact: true }).click();
        await page.getByRole('checkbox', { name: 'Select Ferrite', exact: true }).check();
        await page.locator('#assetAmount').fill('7');
        await page.getByRole('button', { name: 'Transfer selected (1)', exact: true }).click();
        assert.deepEqual(await page.evaluate(() => [s.cargo.Ferrite, store().items.Ferrite]), [7, 93]);
        await page.locator('#assetSearch').fill('Ferrite');
        await page.getByRole('button', { name: 'Load up to capacity' }).click();
        assert.deepEqual(await page.evaluate(() => [s.cargo.Ferrite, store().items.Ferrite]), [40, 60]);
      }
      if (exercise && await page.evaluate(() => typeof fitPresets === 'function')) {
        await page.evaluate(() => {
          store().items['Mining Array'] = 1;
          document.querySelector('#nav [data-tab="Fitting"]').click();
        });
        await page.locator('[data-a="slotpick:High"]').click();
        await page.locator('[data-a="slotequip:Mining Array"]').click();
        await page.locator('[data-a="slotclose"]').click();
        await page.locator('#fitPresetForm input[name=name]').fill('Ore runner');
        await page.getByRole('button', { name: 'Save current loadout' }).click();
        await page.locator('[data-a="slotpick:High"]').click();
        await page.getByRole('button', { name: 'Remove current module' }).click();
        await page.locator('[data-a="slotclose"]').click();
        assert.deepEqual(await page.evaluate(() => [fitted().High, own('Mining Array')]), [undefined, 1]);
        await page.getByRole('button', { name: 'Apply', exact: true }).click();
        assert.deepEqual(await page.evaluate(() => [fitted().High, own('Mining Array')]), ['Mining Array', 0]);
      }
      if (exercise && process.env.FRONTIER_JOURNEYS) {
        const open = tab => page.evaluate(tab => document.querySelector('#nav [data-tab="' + tab + '"]').click(), tab);
        await open('Market');
        await page.evaluate(() => { exchangeV5.select('Ferrite'); render(); });
        const tradeStart = await page.evaluate(() => ({ stock:own('Ferrite'), credits:s.credits }));
        await page.locator('[data-exchange-buy]').click();
        await page.locator('[data-exchange-sell]').click();
        const trade = await page.evaluate(() => ({
          stock: own('Ferrite'), credits: s.credits, entries: s.cashLedger.slice(0, 2).map(entry => entry.amount),
        }));
        assert.equal(trade.stock, tradeStart.stock);
        assert.equal(trade.credits, tradeStart.credits + trade.entries.reduce((x,y)=>x+y,0));
        assert.ok(trade.entries[0] > 0 && trade.entries[1] < 0 && trade.credits <= tradeStart.credits);
        await open('Finance');
        await page.getByRole('heading', { name: 'Recorded cash flow' }).waitFor();

        await page.evaluate(() => { store().items.Ferrite = 20; });
        await open('Refinery');
        await page.getByRole('checkbox', { name: 'Select Ferrite', exact: true }).check();
        await page.locator('#refBatches').fill('1');
        const refining = await page.evaluate(() => {
          const [product, quantity] = ores.Ferrite;
          return { product, quantity, before: own(product) };
        });
        await page.getByRole('button', { name: 'Process selected' }).click();
        assert.equal(await page.evaluate(() => own('Ferrite')), 10);
        assert.equal(await page.evaluate(key => own(key), refining.product), refining.before + refining.quantity);

        await page.evaluate(() => {
          for (const [item, qty] of Object.entries(req('Hull'))) store().items[item] = qty;
          industrySelected = 'Hull';
          industryPage = 'Manufacture';
        });
        await open('Industry');
        const hullCount = await page.evaluate(() => own('Hull'));
        await page.getByRole('button', { name: 'Queue complete production chain' }).click();
        const orderId = await page.evaluate(() => orders().at(-1)?.id);
        assert.ok(orderId);
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForFunction(id => typeof orders === 'function' && orders().some(order => order.id === id), orderId);
        const stock = await page.evaluate(id => {
          const order = orders().find(order => order.id === id);
          const later = order.ready + 600000;
          runProduction(later);
          const result = own('Hull');
          runProduction(later);
          return [order.status, result, own('Hull')];
        }, orderId);
        assert.deepEqual(stock, ['done', hullCount + 1, hullCount + 1]);

        await open('Skills');
        await page.locator('[data-tech-search]').fill('Mining');
        await page.locator('[data-tech-results] [data-tech-node="Mining"]').click();
        const miningLevel = await page.evaluate(() => s.skills.Mining);
        await page.locator('[data-tech-details] [data-a="train:Mining"]').click();
        const trained = await page.evaluate(() => { worldTick(world.training.at(-1).end); save(); return s.skills.Mining; });
        assert.equal(trained, miningLevel + 1);

        await open('Career');
        await page.locator('[data-a="trackobjective:reserve"]').click();
        await open('Command');
        await page.getByRole('heading', { name: 'Tracked objective' }).waitFor();
        await open('Station');
        await page.getByRole('button', { name: 'Unload all cargo' }).click();
        await page.locator('#summary [data-a=undock]').click();
        await open('Mining');
        const ore = await page.evaluate(() => localHarvestResources()[0]);
        const beforeMining = await page.evaluate(key => ({ cargo: s.cargo[key] || 0, deposit: depositInfo(key).remaining }), ore);
        await page.locator('[data-a="mine:' + ore + '"]').click();
        const earned = await page.evaluate(key => {
          const job = s.jobs.find(row => row.type === 'mining');
          job.end = Date.now() - 1;
          tick();
          return { cargo: s.cargo[key] || 0, deposit: depositInfo(key).remaining };
        }, ore);
        assert.ok(earned.cargo > beforeMining.cargo);
        assert.equal(beforeMining.deposit - earned.deposit, earned.cargo - beforeMining.cargo);
        await page.evaluate(() => {
          startBattle(1, false, 0);
          for (let round = 0; round < 20 && battle(); ++round) battleStep(battle().next);
          save();
        });
        const combat = await page.evaluate(() => s.battleReports.at(0));
        assert.equal(combat.outcome, 'Victory');
        assert.ok(combat.dealt > 0 && combat.credits > 0);
        await open('Combat');
        await page.getByRole('heading', { name: 'Battle reports' }).waitFor();
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => typeof window.frontierState === 'function');
        assert.equal(await page.evaluate(() => s.battleReports.length), 1);
        assert.equal(await page.evaluate(() => s.frontierObjective), 'reserve');
        await page.locator('#summary [data-a=dock]').click();
        await page.evaluate(() => {
          store().ships.Prospector = 2;
          document.querySelector('#nav [data-tab="Hangar"]').click();
        });
        const vessels = await page.evaluate(() => vesselRoster().filter(row => row.type === 'Prospector'));
        assert.equal(vessels.length, 2);
        await page.locator('#vessel-name-' + vessels[1].id).fill('Ore runner');
        await page.locator('[data-a="vesselname:' + vessels[1].id + '"]').click();
        await page.locator('[data-a="boardvessel:' + vessels[1].id + '"]').click();
        assert.deepEqual(await page.evaluate(() => [s.ship, store().ships.Prospector, vesselRoster().find(row => row.active).name]),
          ['Prospector', 1, 'Ore runner']);
        const originalVessel = await page.evaluate(() => vesselRoster().find(row => row.type === 'Shuttle').id);
        await page.locator('[data-a="boardvessel:' + originalVessel + '"]').click();
        assert.deepEqual(await page.evaluate(() => [s.ship, store().ships.Prospector, vesselRoster().find(row => row.name === 'Ore runner').active]),
          ['Shuttle', 2, false]);
        const legacyPage = await browser.newPage({ viewport: { width, height } });
        await legacyPage.addInitScript(() => {
          if (localStorage.getItem('space-frontier-v3:profile:guest')) return;
          localStorage.setItem('space-frontier-v3', JSON.stringify({
            credits: 1810, ship: 'Shuttle', loc: 0, docked: true, hangar: { Shuttle: 1 },
            cargo: { Ferrite: 9 }, jobs: [], skills: { Mining: 2, Industry: 0, Combat: 0 },
          }));
        });
        await legacyPage.goto('http://127.0.0.1:' + server.address().port + '/games/space-idle/frontier/', { waitUntil:'domcontentloaded' });
        await legacyPage.waitForFunction(() => typeof frontierState === 'function');
        assert.deepEqual(await legacyPage.evaluate(() => [s.credits, s.cargo.Ferrite, s.skills.Mining]), [1810,9,2]);
        await legacyPage.reload({ waitUntil:'domcontentloaded' });
        await legacyPage.waitForFunction(() => typeof frontierState === 'function');
        assert.deepEqual(await legacyPage.evaluate(() => [s.credits, s.cargo.Ferrite, s.skills.Mining]), [1810,9,2]);
        await legacyPage.close();
        console.log(width + 'px journeys: market cash conservation, refinery, production reload, training, objective, mining conservation, combat report, named vessel boarding and legacy guest migration');
      }
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => typeof window.frontierState === 'function' && window.frontierState().ship === 'Shuttle');
      assert.deepEqual(errors, []);
      assert.deepEqual(requiredFailures, []);
      console.log(width + '×' + height + ': 12 workspaces, reload, zero eager 3D requests and no page exceptions');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());

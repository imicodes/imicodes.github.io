import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {setTimeout} from 'node:timers/promises';
import {chromium} from '@playwright/test';

const url = process.argv[2] ?? 'https://imicodes.github.io/games/frontier-legends/';
const local = await readFile(new URL('../index.html',import.meta.url),'utf8');
const entry = local.match(/src="([^"]+\.js)"/)?.[1];
assert(entry,'Missing bundled entry in the committed Pages HTML');
let found = false;
for (let attempt = 0; attempt < 48; attempt++) {
  try {
    const response = await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(8000)});
    if (response.ok && (await response.text()).includes(entry)) { found = true; break; }
  } catch (error) {
    console.warn('Pages request failed:', error.message);
  }
  await setTimeout(10000);
}
assert(found,'The live Pages URL did not serve the expected build');
const browser = await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror',error => errors.push(error.message));
  page.on('requestfailed',request => errors.push(request.url()));
  page.on('response',response => { if (response.status() >= 400) errors.push(response.url()); });
  await page.goto(url);
  await page.locator('canvas.terrain').waitFor();
  await page.getByLabel('Settler name').fill('Pages smoke');
  await page.getByRole('button',{name:'Enter the territory'}).click();
  await page.getByText(/Pages smoke · Lv 1/).waitFor();
  await page.reload();
  await page.getByText(/Pages smoke · Lv 1/).waitFor();
  await page.locator('canvas.terrain').waitFor();
  await page.locator('.pin.occupied').click();
  const wheel = page.locator('#wheel');
  await wheel.locator('[data-pick="1"]').click();
  await wheel.getByRole('button',{name:'Accept'}).waitFor();
  assert.match(await wheel.locator('#estimate').innerText(),/Load wagon/);
  assert.equal(await page.locator('#activity').innerText(),'Itinerary clear');
  await wheel.locator('.dismiss').click();
  await wheel.waitFor({state:'hidden'});
  await page.getByRole('button',{name:'Satchel',exact:true}).click();
  await page.locator('.inventory .face').waitFor();
  assert.equal(await page.locator('.socket').count(),5);
  await page.locator('[data-pocket=coat]').click();
  await page.locator('.item-note').getByText('Canvas coat',{exact:true}).waitFor();
  assert.deepEqual(errors,[]);
  console.log('Production bundle and local save verified at',url);
} finally {
  await browser.close();
}

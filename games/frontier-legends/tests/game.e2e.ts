import { expect, test, type Page } from '@playwright/test';

async function create(page: Page) {
  await page.goto('./');
  await page.getByLabel('Settler name').fill('Ada Calder');
  await page.getByRole('button',{name:'Enter the territory'}).click();
  await expect(page.getByText(/Ada Calder · Lv 1/)).toBeVisible();
  await expect(page.locator('#map > canvas.terrain')).toBeVisible();
}

test('creation, navigation, travel, offline settlement, gear and quests', async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => errors.push(request.url()));
  page.on('response', result => { if (result.status() >= 400) errors.push(result.url()); });
  await create(page);
  const pin = page.locator('.pin.occupied');
  const before = await pin.getAttribute('style');
  await page.getByRole('button',{name:'Zoom in'}).click();
  await expect(pin).not.toHaveAttribute('style',before!);
  await page.getByRole('button',{name:'Center on settler'}).click();
  await pin.click();
  await expect(page.getByRole('heading',{name:'Cinder Basin Trading Post'})).toBeVisible();
  await page.getByRole('button',{name:'Quests',exact:true}).click();
  await page.getByRole('button',{name:'Claim',exact:true}).click();
  await expect(page.getByText('Claimed',{exact:true})).toBeVisible();
  for (const name of ['Character','Satchel','Trading post','Journal','Save & settings']) {
    await page.getByRole('button',{name,exact:true}).click();
    await expect(page.locator('#window')).toBeVisible();
    await page.getByRole('button',{name:'Close window'}).click();
    await expect(page.locator('#window')).toBeHidden();
  }
  await page.getByPlaceholder('Find a landmark').fill('Cinder Basin Homestead');
  await page.locator('#results').getByRole('button').click();
  await expect(page.getByRole('heading',{name:'Cinder Basin Homestead'})).toBeVisible();
  await page.getByRole('button',{name:'Accept'}).first().click();
  await expect(page.locator('#activity')).toContainText('Travelling');
  const future = new Date(Date.now()+180000);
  await page.clock.setFixedTime(future);
  await page.reload();
  await expect(page.locator('#activity')).toHaveText('Itinerary clear');
  await expect(page.locator('#position')).toHaveText('Cinder Basin Homestead');
  await page.getByRole('button',{name:'Journal',exact:true}).click();
  await expect(page.getByText(/Harvest grain completed/)).toHaveCount(1);
  await page.reload();
  await page.getByRole('button',{name:'Journal',exact:true}).click();
  await expect(page.getByText(/Harvest grain completed/)).toHaveCount(1);
  await expect(page.locator('body')).not.toContainText('import {');
  expect(errors).toEqual([]);
});

test('legacy migration, trade, equipping, and another tab', async ({page,context}) => {
  await page.addInitScript(() => localStorage.setItem('frontier-legends-v01',JSON.stringify({
    name:'Legacy Ada',location:0,level:5,bank:10,cash:30,inventory:{Wheat:2},energy:54,
  })));
  await page.goto('./');
  await expect(page.locator('#stats')).toContainText('Legacy Ada · Lv 5');
  await page.getByRole('button',{name:'Trading post',exact:true}).click();
  await page.getByRole('button',{name:'Buy · $10',exact:true}).click();
  await page.getByRole('button',{name:'Rest · $3'}).click();
  await page.getByRole('button',{name:'Satchel',exact:true}).click();
  await page.getByRole('button',{name:'Equip',exact:true}).click();
  await expect(page.getByRole('button',{name:'Unequip'})).toBeVisible();
  const second = await context.newPage();
  await second.goto('./');
  await expect(second.locator('#stats')).toContainText('$27');
  expect(await page.evaluate(() => localStorage.getItem('frontier-legends-v01'))).toContain('Legacy Ada');
});

for (const [width,height] of [[1920,1080],[2560,1440],[3440,1440],[390,844],[768,1024]]) {
  test('layout at ' + width + ' × ' + height, async ({page},info) => {
    await page.setViewportSize({width,height});
    await create(page);
    await expect(page.locator('#trail')).toBeVisible();
    await expect(page.locator('#window')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.screenshot({path:info.outputPath('frontier-' + width + '.png')});
    await page.locator('#objective button').click();
    await expect(page.locator('#wheel')).toBeVisible();
    await expect(page.locator('#wheel')).not.toHaveClass(/offset/);
    await expect(page.locator('#wheel .medal')).toHaveCount(6);
    await expect(page.locator('#wheel .tracked')).toContainText('Sort mail');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect(page.locator('#estimate button')).toBeInViewport({ratio:0.99999});
    await page.locator('#wheel').evaluate(async el => { await Promise.all(el.getAnimations().map(a=>a.finished)); });
    await page.screenshot({path:info.outputPath('work-' + width + '.png')});
    await page.locator('nav [data-window=pack]').click();
    await expect(page.locator('.socket')).toHaveCount(5);
    await expect(page.locator('.empty-note')).toBeVisible();
    await page.locator('[data-pocket=coat]').click();
    await expect(page.locator('.item-note')).toContainText('Canvas coat');
    await expect(page.locator('.item-note button')).toBeInViewport({ratio:.9999});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    await page.screenshot({path:info.outputPath('inventory-' + width + '.png')});
  });
}
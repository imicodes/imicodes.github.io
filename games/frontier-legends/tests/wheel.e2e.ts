import { expect, test, type Page } from '@playwright/test';

async function enter(page: Page) {
  await page.goto('./');
  await page.getByLabel('Settler name').fill('Reed');
  await page.getByRole('button',{name:'Enter the territory'}).click();
  await expect(page.locator('.pin.occupied')).toBeVisible();
}

test('the wheel previews without committing, changes duration and opens town',async ({page})=>{
  await enter(page);
  const pin = page.locator('.pin.occupied');
  const ring = page.locator('#wheel');
  await pin.click();
  await expect(page.locator('#window')).toBeHidden();
  await expect(ring.locator('[data-pick]')).toHaveCount(3);
  const wagon = ring.getByRole('button',{name:'Load wagon'});
  await wagon.hover();
  await expect(page.locator('#estimate')).toContainText('Load wagon');
  await expect(page.locator('#estimate button')).toHaveCount(0);
  await wagon.click();
  await ring.locator('.length').click();
  await expect(page.locator('#estimate')).toContainText('5 min');
  await expect(page.locator('#activity')).toHaveText('Itinerary clear');
  await page.keyboard.press('Escape');
  await expect(ring).toBeHidden();
  await pin.press('Enter');
  await ring.locator('[data-pick="0"]').press('ArrowRight');
  await expect(wagon).toBeFocused();
  await ring.getByRole('button',{name:'Visit town'}).click();
  await expect(page.locator('#window')).toContainText('Bunkhouse');
  await expect(ring).toBeHidden();
});

test('touch selection, an edge landmark and travel confirmation',async ({browser})=>{
  const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  try {
    await enter(page);
    await page.locator('.pin.occupied').tap();
    await page.locator('[data-pick="2"]').tap();
    await expect(page.locator('#estimate')).toContainText('Carry dispatch');
    await page.locator('.dismiss').tap();
    await expect(page.locator('#activity')).toHaveText('Itinerary clear');
    await page.locator('#search').fill('Frostgate Diggings');
    await page.locator('#results button').tap();
    await page.locator('#wheel').evaluate(async el => { await Promise.all(el.getAnimations().map(a=>a.finished)); });
    const bounds = await page.locator('.medal').evaluateAll(buttons => buttons.map(b=>{
      const {left,top,right,bottom} = b.getBoundingClientRect();
      return left>=0 && top>=0 && right<=innerWidth && bottom<=innerHeight;
    }));
    expect(bounds).toEqual([true,true,true,true,true,true]);
    const preview = await page.locator('#estimate').boundingBox();
    const toolbar = await page.locator('nav').boundingBox();
    expect(preview!.y+preview!.height).toBeLessThan(toolbar!.y);
    await page.locator('[data-ride]').tap();
    await expect(page.locator('#estimate')).toContainText('Ride to Frostgate Diggings');
    await page.getByRole('button',{name:'Travel here'}).tap();
    await expect(page.locator('#wheel')).toBeHidden();
    await expect(page.locator('#activity')).toContainText('Travelling');
  } finally { await page.close(); }
});

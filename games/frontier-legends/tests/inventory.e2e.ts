import { test, expect, type Page } from '@playwright/test';
import { newSave } from '../src/engine/simulation';

async function pack(page:Page) {
  const s=newSave('Ada Calder','Explorer',Date.now(),1);
  s.xp=360;
  s.cash=63;
  s.stock={'Work tool':1,'Canvas coat':1,'Leather hat':1,'Trail boots':1,'Riding horse':1,
    timber:4,ore:12,grain:7,supplies:9,hide:2};
  s.equipment={hat:'Leather hat',boots:'Trail boots'};
  await page.goto('./');
  await page.locator('summary').click();
  await page.locator('#create-import').setInputFiles({name:'ada.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(s))});
  await page.locator('.pin.occupied').waitFor();
  await expect(page.locator('#message')).toBeEmpty({timeout:10000});
  await page.getByRole('button',{name:'Satchel',exact:true}).click();
  await expect(page.locator('.bag-grid button')).toHaveCount(8);
  await expect(page.locator('.socket.filled')).toHaveCount(2);
}

test('manage gear and sell stacks in the satchel',async ({page},info)=>{
  await page.setViewportSize({width:1920,height:1080});
  await pack(page);
  const coat=page.locator('.tile[data-inspect="Canvas coat"]');
  const slot=page.locator('[data-pocket=coat]');
  await coat.click();
  await page.screenshot({path:info.outputPath('satchel-1920.png')});
  await coat.dragTo(slot);
  await expect(slot).toHaveClass(/filled/);
  await expect(page.locator('.perks')).toContainText('+2');
  await expect(coat).toHaveCount(0);
  await slot.dragTo(page.locator('.bag-grid'));
  await expect(coat).toBeVisible();
  await page.locator('.bag-bar').getByText('Goods').click();
  await expect(page.locator('.bag-grid button')).toHaveCount(5);
  await page.locator('#bag-sort').selectOption('2');
  await expect(page.locator('.bag-grid button').first()).toHaveAttribute('data-inspect','ore');
  await page.locator('[data-inspect=ore]').click();
  await page.locator('.item-note button').click();
  await expect(page.locator('[data-inspect=ore]')).toHaveText('11');
  await expect(page.locator('#balance')).toHaveText('$65');
  await page.reload();
  await page.locator('nav [data-window=pack]').click();
  await expect(page.locator('[data-inspect=ore]')).toHaveText('11');
  await expect(coat).toBeVisible();
});

test('touch inventory supports gear selection and removal',async ({browser},info)=>{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  try {
    await pack(page);
    await page.locator('.tile[data-inspect="Riding horse"]').tap();
    await page.getByRole('button',{name:'Equip',exact:true}).tap();
    await expect(page.locator('.perks')).toContainText('25%');
    await expect(page.locator('.item-note button')).toBeInViewport({ratio:.9999});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
    await page.screenshot({path:info.outputPath('satchel-390.png')});
    await page.locator('[data-pocket=mount]').tap();
    await page.getByRole('button',{name:'Unequip'}).tap();
    await expect(page.locator('.tile[data-inspect="Riding horse"]')).toBeVisible();
  } finally { await page.close(); }
});

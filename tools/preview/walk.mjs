// Walk the whole flow in a phone-sized browser and save screenshots to tools/preview/out/.
// Start the web preview first: CI=1 npx expo start --web --port 8099
// Env: URL (default http://localhost:8099), CHROME (path to Chrome, default /usr/bin/google-chrome)
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
const out = new URL('./out/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: process.env.LOCALE || 'zh-TW' });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
p.on('dialog', d => d.accept());
// Every request that leaves this machine: the app promises it never talks to the network
const outside = [];
p.on('request', (r) => { const h = new URL(r.url()).hostname; if (!['localhost', '127.0.0.1'].includes(h) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) outside.push(r.url()); });
await p.goto(process.env.URL || 'http://localhost:8099'); await p.waitForTimeout(4000);
// Intro: three pages, then the household page
for (const k of [1, 2, 3]) { await p.screenshot({ path: out + `0-intro-${k}.png` }); await p.getByText(k < 3 ? '下一步' : '開始', { exact: true }).click(); await p.waitForTimeout(700); }
await p.screenshot({ path: out + '1-onboarding.png' });
await p.getByLabel('增加').nth(1).click();
await p.getByRole('switch', { name: '寵物' }).click();
await p.getByText(/產生清單/).click(); await p.waitForTimeout(800);
await p.screenshot({ path: out + '2-bags.png' });
await p.getByText('家裡的防災包').click(); await p.waitForTimeout(500);
await p.screenshot({ path: out + '3-bag.png' });
// Long-press the water and drag it down past the 照明通訊 heading, into that group
const names = async () => (await p.locator('text=/^(瓶裝水 600ml|乾糧（餅乾、罐頭）|手電筒)$/').allTextContents());
const before = await names();
const r0 = await p.getByText('瓶裝水 600ml', { exact: true }).boundingBox();
await p.mouse.move(r0.x + 40, r0.y + 10); await p.mouse.down(); await p.waitForTimeout(600);
for (let k = 1; k <= 10; k++) { await p.mouse.move(r0.x + 40, r0.y + 10 + k * 15); await p.waitForTimeout(30); }
await p.screenshot({ path: out + '3b-dragging.png' });
await p.mouse.up(); await p.waitForTimeout(500);
const after = await names();
const y = async (t) => (await p.getByText(t, { exact: true }).boundingBox()).y;
const movedGroup = (await y('瓶裝水 600ml')) > (await y('照明通訊')) && (await y('瓶裝水 600ml')) < (await y('手電筒'));
// Swipe the flashlight row left to show 刪除, then tap it
const r1 = await p.getByText('收音機', { exact: true }).boundingBox();
await p.mouse.move(r1.x + 200, r1.y + 10); await p.mouse.down();
for (let k = 1; k <= 8; k++) { await p.mouse.move(r1.x + 200 - k * 12, r1.y + 10); await p.waitForTimeout(20); }
await p.mouse.up(); await p.waitForTimeout(400);
await p.screenshot({ path: out + '3c-swiped.png' });
await p.mouse.click(332, r1.y + 15); await p.waitForTimeout(300);
const radioGone = await p.getByText('收音機', { exact: true }).count();
await p.getByText('復原', { exact: true }).click(); await p.waitForTimeout(300);
// Clothes have nothing that expires, so the group starts closed; tapping the heading opens it
const closedBefore = await p.getByText('輕便雨衣', { exact: true }).count();
await p.getByText('衣物保暖', { exact: true }).click(); await p.waitForTimeout(300);
const openAfter = await p.getByText('輕便雨衣', { exact: true }).count();
console.log(JSON.stringify({ before, after, movedGroup, radioGone, closedBefore, openAfter }));
if (!movedGroup || radioGone !== 0 || closedBefore !== 0 || openAfter !== 1) process.exitCode = 1;
await p.getByText('瓶裝水 600ml').click(); await p.waitForTimeout(500);
await p.getByLabel('圖示 🧃').click();
await p.getByRole('switch', { name: '有期限' }).click();
const sels = p.locator('select'); await sels.nth(0).selectOption({ label: '2026 年' }); await sels.nth(1).selectOption({ label: '12 月' });
await p.screenshot({ path: out + '4-item.png' });
await p.getByText('完成', { exact: true }).click(); await p.waitForTimeout(400);
await p.getByText('乾糧（餅乾、罐頭）').click(); await p.getByRole('switch', { name: '有期限' }).click();
await p.locator('select').nth(0).selectOption({ label: '2027 年' }); await p.locator('select').nth(1).selectOption({ label: '1 月' });
await p.getByText('完成', { exact: true }).click(); await p.waitForTimeout(400);
await p.getByText('電池', { exact: true }).click(); await p.getByRole('switch', { name: '有期限' }).click();
await p.locator('select').nth(0).selectOption({ label: '2025 年' }); await p.getByText('完成', { exact: true }).click(); await p.waitForTimeout(400);
// delete + undo
await p.getByText('哨子', { exact: true }).click(); await p.getByText('刪除這樣物資').click(); await p.waitForTimeout(300);
await p.screenshot({ path: out + '5-undo.png' });
await p.getByText('復原', { exact: true }).click(); await p.waitForTimeout(300);
const back = await p.getByText('哨子', { exact: true }).count();
await p.getByText('‹ 返回').click(); await p.waitForTimeout(300);
await p.getByText('快過期').last().click(); await p.waitForTimeout(500);
await p.screenshot({ path: out + '6-soon.png' });
await p.getByText('防災包').last().click(); await p.waitForTimeout(300);
await p.screenshot({ path: out + '7-locked.png' });
// Place slots: the car kit's list can be previewed; creating it needs the purchase (the web preview unlocks without a store)
await p.getByText('車上', { exact: true }).click(); await p.waitForTimeout(400);
await p.screenshot({ path: out + '7a-place.png' });
const preview = await p.getByText('三角警示牌', { exact: true }).count();
await p.getByText(/買斷後建立$/).click(); await p.waitForTimeout(400);
await p.screenshot({ path: out + '7b-unlock.png' });
await p.getByText(/^NT\$30 買斷$/).click(); await p.waitForTimeout(400);
const bought = await p.getByText('已買斷', { exact: true }).count();
await p.getByText('好', { exact: true }).click(); await p.waitForTimeout(400);
const canAdd = await p.getByText('新增防災包', { exact: true }).count();
await p.getByText('車上', { exact: true }).click(); await p.waitForTimeout(400);
await p.getByText('建立這個防災包', { exact: true }).click(); await p.waitForTimeout(500);
const carKit = await p.getByText('車上的防災包', { exact: true }).count() && await p.getByText('三角警示牌', { exact: true }).count();
await p.getByText('返回').first().click(); await p.waitForTimeout(400);
const slotGone = (await p.getByText('車上', { exact: true }).count()) === 0;
await p.screenshot({ path: out + '7c-bags.png' });
console.log(JSON.stringify({ preview, bought, canAdd, carKit, slotGone }));
if (!preview || bought !== 1 || canAdd !== 1 || !carKit || !slotGone) process.exitCode = 1;

await p.getByText('設定').last().click(); await p.waitForTimeout(300);
await p.screenshot({ path: out + '8-settings.png' });
// Categories: add one, pick it for an item, delete it (items go to 其他) and undo
await p.getByText('類別', { exact: true }).click(); await p.waitForTimeout(300);
await p.getByText('新增', { exact: true }).click(); await p.waitForTimeout(300);
await p.getByPlaceholder('例如：車用').fill('車用');
await p.getByText('完成', { exact: true }).click(); await p.waitForTimeout(300);
await p.screenshot({ path: out + '9-cats.png' });
const catAdded = await p.getByText('車用', { exact: true }).count();
await p.getByText('‹ 返回').click(); await p.waitForTimeout(300);
await p.getByText('防災包').last().click(); await p.waitForTimeout(300);
await p.getByText('家裡的防災包').click(); await p.waitForTimeout(300);
await p.getByText('手電筒', { exact: true }).click(); await p.waitForTimeout(300);
await p.getByText('類別', { exact: true }).last().click(); await p.waitForTimeout(500);
await p.screenshot({ path: out + '10-picker.png' });
await p.getByRole('button', { name: '車用' }).click(); await p.waitForTimeout(300);
await p.getByText('完成', { exact: true }).click(); await p.waitForTimeout(400);
const carGroup = await p.getByText('車用', { exact: true }).count();
console.log(JSON.stringify({ catAdded, carGroup }));
if (catAdded !== 1 || carGroup !== 1) process.exitCode = 1;
const w = await p.evaluate(() => document.documentElement.scrollWidth);
console.log(JSON.stringify({ undoRestored: back === 1, scrollWidth: w, errs, outside }));
if (back !== 1 || w > 390 || errs.length || outside.length) process.exitCode = 1;
await b.close();

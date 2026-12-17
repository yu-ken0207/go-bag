// Walk the whole flow in a phone-sized browser and save screenshots to tools/preview/out/.
// Start the web preview first: CI=1 npx expo start --web --port 8099
// Env: URL (default http://localhost:8099), CHROME (path to Chrome, default /usr/bin/google-chrome)
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
const out = new URL('./out/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
p.on('dialog', d => d.accept());
await p.goto(process.env.URL || 'http://localhost:8099'); await p.waitForTimeout(4000);
await p.screenshot({ path: out + '1-onboarding.png' });
await p.getByLabel('增加').nth(1).click();
await p.getByRole('switch', { name: '寵物' }).click();
await p.getByText(/產生清單/).click(); await p.waitForTimeout(800);
await p.screenshot({ path: out + '2-bags.png' });
await p.getByText('家裡的防災包').click(); await p.waitForTimeout(500);
await p.screenshot({ path: out + '3-bag.png' });
await p.getByText('瓶裝水 600ml').click(); await p.waitForTimeout(500);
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

await p.getByText('設定').last().click(); await p.waitForTimeout(300);
await p.screenshot({ path: out + '8-settings.png' });
const w = await p.evaluate(() => document.documentElement.scrollWidth);
console.log(JSON.stringify({ undoRestored: back === 1, scrollWidth: w, errs }));
if (back !== 1 || w > 390 || errs.length) process.exitCode = 1;
await b.close();

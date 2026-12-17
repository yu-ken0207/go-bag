// Raw App Store screenshots from the web preview (6.9" iPhone: 440x956 at 3x = 1320x2868).
// Serve a production web export first, so development-only rows stay hidden:
//   npx expo export -p web --output-dir <dist> && (cd <dist> && python3 -m http.server 8099)
// Usage: node tools/preview/shoot.mjs <output folder>
// Env: URL (default http://localhost:8099), CHROME (default /usr/bin/google-chrome)
// The web preview keeps nothing between loads, so the script fills a kit and sets expiry dates through the UI.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
const out = process.argv[2] || new URL('./shots/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3, locale: 'zh-TW' });
p.on('dialog', (d) => d.accept());
const wait = (ms) => p.waitForTimeout(ms);
const shot = async (n) => { await wait(600); await p.screenshot({ path: `${out}/${n}.png` }); console.log('saved', n); };
const today = new Date();
const plus = (days) => { const d = new Date(today); d.setDate(d.getDate() + days); return d; };

await p.goto(process.env.URL || 'http://localhost:8099'); await wait(4000);
// Household: 2 adults, 1 kid, a pet
await p.getByLabel('增加').nth(0).click();
await p.getByLabel('增加').nth(1).click();
await p.getByRole('switch', { name: '寵物' }).click();
await shot('4-onboarding');
await p.getByText(/產生清單/).click(); await wait(800);
await p.getByText('家裡的防災包').click(); await wait(600);

// Expiry dates spread over the next months, so the home screen has red, amber and green tags
const dates = [['瓶裝水 600ml', 5], ['乾糧（餅乾、罐頭）', 19], ['電池', 26], ['急救包', 120], ['手電筒', 400]];
for (const [name, days] of dates) {
  const row = p.getByText(name, { exact: true });
  if (!(await row.count())) { console.log('not found', name); continue; }
  await row.first().click(); await wait(500);
  await p.getByRole('switch', { name: '有期限' }).click(); await wait(300);
  const d = plus(days); const sel = p.locator('select');
  await sel.nth(0).selectOption(String(d.getFullYear()));
  await sel.nth(1).selectOption(String(d.getMonth() + 1));
  await sel.nth(2).selectOption(String(d.getDate()));
  await p.getByText('完成', { exact: true }).click(); await wait(500);
}
await shot('2-bag');
await p.getByText('返回').first().click(); await wait(400);
await p.getByText('快過期', { exact: true }).last().click(); await wait(600);
await shot('1-soon');
await p.getByText('設定', { exact: true }).last().click(); await wait(500);
await shot('5-settings');
await p.getByText('類別', { exact: true }).click(); await wait(500);
await shot('3-categories');
await b.close();

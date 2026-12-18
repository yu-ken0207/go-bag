// Raw App Store screenshots from the web preview (6.9" iPhone: 440x956 at 3x = 1320x2868).
// Serve a production web export first, so development-only rows stay hidden:
//   npx expo export -p web --output-dir <dist> && (cd <dist> && python3 -m http.server 8099)
// Usage: node tools/preview/shoot.mjs <output folder>   (LOCALE=en-US for the English screens)
// Env: URL (default http://localhost:8099), CHROME (default /usr/bin/google-chrome)
// The web preview keeps nothing between loads, so the script fills a kit and sets expiry dates through the UI.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
const out = process.argv[2] || new URL('./shots/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3, locale: process.env.LOCALE || 'zh-TW' });
const en = !(process.env.LOCALE || 'zh-TW').startsWith('zh');
const T = (zh, e) => (en ? e : zh);
p.on('dialog', (d) => d.accept());
const wait = (ms) => p.waitForTimeout(ms);
const shot = async (n) => { await wait(600); await p.screenshot({ path: `${out}/${n}.png` }); console.log('saved', n); };
const today = new Date();
const plus = (days) => { const d = new Date(today); d.setDate(d.getDate() + days); return d; };

await p.goto(process.env.URL || 'http://localhost:8099'); await wait(4000);
// Intro pages first
await p.getByText(T('略過', 'Skip'), { exact: true }).click(); await wait(600);
// Household: 2 adults, 1 kid, a pet
await p.getByLabel(T('增加', 'Increase')).nth(0).click();
await p.getByLabel(T('增加', 'Increase')).nth(1).click();
await p.getByRole('switch', { name: T('寵物', 'Pets') }).click();
await shot('4-onboarding');
await p.getByText(en ? /Make My List/ : /產生清單/).click(); await wait(800);
await p.getByText(T('家裡的防災包', 'Home kit')).click(); await wait(600);

// Expiry dates spread over the next months, so the home screen has red, amber and green tags
const dates = en
  ? [['Bottled water 600 ml', 5], ['Non-perishable food', 19], ['Batteries', 26], ['First aid kit', 120], ['Flashlight', 400]]
  : [['瓶裝水 600ml', 5], ['乾糧（餅乾、罐頭）', 19], ['電池', 26], ['急救包', 120], ['手電筒', 400]];
for (const [name, days] of dates) {
  const row = p.getByText(name, { exact: true });
  if (!(await row.count())) { console.log('not found', name); continue; }
  await row.first().click(); await wait(500);
  await p.getByRole('switch', { name: T('有期限', 'Expires') }).click(); await wait(300);
  const d = plus(days); const sel = p.locator('select');
  await sel.nth(0).selectOption(String(d.getFullYear()));
  await sel.nth(1).selectOption(String(d.getMonth() + 1));
  await sel.nth(2).selectOption(String(d.getDate()));
  await p.getByText(T('完成', 'Done'), { exact: true }).click(); await wait(500);
}
await shot('2-bag');
await p.getByText(T('返回', 'Back')).first().click(); await wait(400);
await p.getByText(T('快過期', 'Expiring'), { exact: true }).last().click(); await wait(600);
await shot('1-soon');
await p.getByText(T('設定', 'Settings'), { exact: true }).last().click(); await wait(500);
await shot('5-settings');
await p.getByText(T('類別', 'Categories'), { exact: true }).click(); await wait(500);
await shot('3-categories');
await b.close();

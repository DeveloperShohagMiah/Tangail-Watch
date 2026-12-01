import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await page.addInitScript(() => localStorage.setItem('tangail-watch-language', 'en'));
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
const hamburger = page.getByRole('button', { name: 'Open menu' });
console.log(`${await hamburger.isVisible() ? 'PASS' : 'FAIL'}  mobile hamburger visible`);
await hamburger.click();
await page.locator('[role="dialog"]').getByText('Reports', { exact: true }).first().waitFor({ state: 'visible' });
console.log('PASS  mobile sheet navigation opens');
await page.keyboard.press('Escape');

await page.goto('http://localhost:5173/report-issue', { waitUntil: 'networkidle' });
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
console.log(`${overflow <= 2 ? 'PASS' : 'FAIL'}  no horizontal overflow on report form (${overflow}px)`);

await page.goto('http://localhost:5173/map', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
console.log(`${await page.locator('.leaflet-container').count() > 0 ? 'PASS' : 'FAIL'}  mobile map renders`);

console.log(`${errors.length === 0 ? 'PASS' : 'FAIL'}  no page errors on mobile${errors.length ? ` — ${errors[0]}` : ''}`);
await browser.close();

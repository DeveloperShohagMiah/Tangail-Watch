import { chromium } from 'playwright';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD to a real admin account before running sidebar-check.');
  process.exit(1);
}

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.addInitScript(() => localStorage.setItem('tangail-watch-language', 'en'));
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle' });
await page.getByLabel('Email address').fill(ADMIN_EMAIL);
await page.getByLabel(/Password/).fill(ADMIN_PASSWORD);
await page.getByRole('button', { name: /Sign in/ }).click();
await page.waitForURL(/admin/);

for (const path of ['/dashboard', '/admin']) {
  await page.goto(`http://localhost:5173${path}`, { waitUntil: 'networkidle' });
  const aside = page.locator('aside').first();
  const visible = await aside.isVisible();
  const width = visible ? (await aside.boundingBox()).width : 0;
  console.log(`${visible && width >= 240 ? 'PASS' : 'FAIL'}  ${path} sidebar visible (${Math.round(width)}px)`);
  const nav = await aside.locator('a[href^="/dashboard"], a[href^="/admin"]').count();
  console.log(`${nav >= 4 ? 'PASS' : 'FAIL'}  ${path} sidebar has navigation links (${nav})`);
  const header = await page.locator('header').first().boundingBox();
  console.log(`${header && header.x >= 240 ? 'PASS' : 'FAIL'}  ${path} header offset by sidebar (${Math.round(header?.x || 0)}px)`);
}

// Toggle via sidebar trigger
await page.goto('http://localhost:5173/dashboard', { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Toggle sidebar' }).first().click();
await page.waitForTimeout(300);
console.log(`${await page.locator('aside').count() === 0 ? 'PASS' : 'FAIL'}  desktop sidebar collapses`);
await page.getByRole('button', { name: 'Toggle sidebar' }).first().click();
await page.waitForTimeout(300);
console.log(`${await page.locator('aside').isVisible() ? 'PASS' : 'FAIL'}  desktop sidebar reopens`);

// Mobile
await page.setViewportSize({ width: 390, height: 844 });
await page.goto('http://localhost:5173/dashboard', { waitUntil: 'networkidle' });
console.log(`${!(await page.locator('aside').first().isVisible()) ? 'PASS' : 'FAIL'}  mobile hides desktop sidebar`);
await page.getByRole('button', { name: 'Toggle sidebar' }).first().click();
await page.waitForTimeout(300);
const sheetLinks = await page.locator('[role="dialog"] a[href^="/dashboard"]').count();
console.log(`${sheetLinks >= 4 ? 'PASS' : 'FAIL'}  mobile sheet has navigation links (${sheetLinks})`);

console.log(`${errors.length === 0 ? 'PASS' : 'FAIL'}  no page errors${errors.length ? ` — ${errors[0]}` : ''}`);
await browser.close();

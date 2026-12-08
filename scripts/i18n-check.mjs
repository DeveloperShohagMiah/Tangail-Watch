import { chromium } from 'playwright';

const BASE = 'http://localhost:5173';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD to a real admin account before running i18n-check.');
  process.exit(1);
}

const results = [];
const errors = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: Boolean(ok) });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await context.clearCookies();
const page = await context.newPage();
page.on('pageerror', (e) => errors.push(e.message));

async function switchTo(language) {
  // Segmented navbar toggle (aria-label on each option button).
  await page.getByRole('button', { name: language === 'bn' ? 'বাংলা' : 'English' }).first().click();
  await page.waitForTimeout(500);
}

async function waitReady(url) {
  await page.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
}

try {
  // Default Bangla for a fresh visitor
  await waitReady('/');
  check('default language is Bangla', await page.locator('html').getAttribute('lang') === 'bn');
  check('Bangla hero', (await page.getByRole('heading', { level: 1 }).innerText()).includes('টাঙ্গাইল'));
  check('Bangla navbar', (await page.locator('header').innerText()).includes('অভিযোগসমূহ'));
  check('Bangla stats card', (await page.locator('main').innerText()).includes('অনুমোদিত রিপোর্ট'));

  // Switch to English
  await switchTo('en');
  check('switched to English', await page.locator('html').getAttribute('lang') === 'en');
  check('English hero', (await page.getByRole('heading', { level: 1 }).innerText()).includes('Improve Tangail'));
  check('English navbar', (await page.locator('header').innerText()).includes('Reports'));

  // Persistence across refresh
  await page.reload({ waitUntil: 'domcontentloaded' });
  check('English persisted on refresh', await page.locator('html').getAttribute('lang') === 'en');

  // Bangla across routes
  await switchTo('bn');
  for (const route of ['/reports', '/map', '/about', '/report-issue', '/login', '/register']) {
    await waitReady(route);
    const text = await page.locator('body').innerText();
    const banglaCount = (text.match(/[\u0980-\u09FF]/g) || []).length;
    check(`${route} rendered in Bangla`, banglaCount > 20, `${banglaCount} Bengali chars`);
  }

  // Login and dashboards in Bangla
  await waitReady('/login');
  await page.locator('input[type="email"]').fill(ADMIN_EMAIL);
  await page.locator('input[type="password"]').fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: /সাইন ইন/ }).click();
  await page.waitForURL(/\/admin/, { timeout: 15000, waitUntil: 'domcontentloaded' });
  check('admin dashboard in Bangla', (await page.locator('body').innerText()).includes('প্ল্যাটফর্ম'));
  await waitReady('/dashboard');
  check('citizen dashboard in Bangla', (await page.locator('body').innerText()).includes('আমার রিপোর্ট'));

  // Form values survive a language switch
  await waitReady('/report-issue');
  await page.getByLabel(/রিপোর্টের শিরোনাম/).fill('ভাষা পরীক্ষার রিপোর্ট শিরোনাম');
  await switchTo('en');
  check('form value preserved on switch', (await page.getByLabel(/Report title/).inputValue()) === 'ভাষা পরীক্ষার রিপোর্ট শিরোনাম');
  await switchTo('bn');

  // Validation messages follow language
  await waitReady('/login');
  await page.getByRole('button', { name: /সাইন ইন/ }).click();
  await page.waitForTimeout(400);
  check('Bangla validation messages', (await page.locator('body').innerText()).includes('ইমেইল আবশ্যক'));
  await switchTo('en');
  await page.getByRole('button', { name: /Sign in/ }).click();
  await page.waitForTimeout(400);
  check('English validation messages', (await page.locator('body').innerText()).includes('Email is required'));

  check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} catch (error) {
  check('i18n check completed', false, error.message);
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) process.exitCode = 1;

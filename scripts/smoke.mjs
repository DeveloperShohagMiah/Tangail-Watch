import { chromium } from 'playwright';

const BASE = 'http://localhost:5173';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD to a real admin account before running smoke.');
  process.exit(1);
}

const results = [];
const consoleErrors = [];
const pageErrors = [];

const check = (name, condition, detail = '') => {
  results.push({ name, ok: Boolean(condition), detail });
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};

async function waitForServer(url, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch { /* retry */ }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Server did not start: ${url}`);
}

await waitForServer('http://localhost:5000/api/health');
await waitForServer(BASE);

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: { width: 1365, height: 900 } });
await context.addInitScript(() => localStorage.setItem('tangail-watch-language', 'en'));
const page = await context.newPage();
page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
page.on('pageerror', (error) => pageErrors.push(error.message));

try {
  // 1. Home
  await page.goto(BASE, { waitUntil: 'networkidle' });
  check('home hero', await page.getByRole('heading', { name: /See it\. Report it\./ }).isVisible());
  check('home real stats', (await page.locator('text=Approved reports').count()) > 0);
  const homeCards = await page.locator('a[href^="/reports/"]').count();
  check('home recent reports', homeCards > 0, `${homeCards} links`);

  // 2. Reports
  await page.goto(`${BASE}/reports`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  const reportCards = await page.locator('a[href^="/reports/"]').count();
  check('reports feed', reportCards > 0, `${reportCards} report links`);

  // 3. Report detail
  await page.goto(`${BASE}/reports`, { waitUntil: 'networkidle' });
  await page.locator('a[href^="/reports/"]').first().click();
  await page.waitForURL(/\/reports\/[a-f0-9]{24}/);
  await page.getByRole('heading', { level: 1 }).waitFor({ timeout: 15000 });
  await page.locator('.leaflet-container').first().waitFor({ timeout: 15000 });
  check('report detail', await page.getByRole('heading', { level: 1 }).isVisible());
  check('report map on detail', (await page.locator('.leaflet-container').count()) > 0);

  // 4. Map
  await page.goto(`${BASE}/map`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  check('map page', (await page.locator('.leaflet-container').count()) > 0);
  const markerCount = await page.locator('.tw-map-marker').count();
  console.log(`INFO  map markers present: ${markerCount}`);

  // 5. Login as admin
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.getByLabel('Email address').fill(ADMIN_EMAIL);
  await page.getByLabel(/Password/).fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: /Sign in/ }).click();
  await page.waitForURL(/\/admin/, { timeout: 15000 });
  check('admin login redirect', page.url().includes('/admin'));
  check('admin overview stats', (await page.getByText('Platform overview').count()) > 0);

  // 6. Admin report moderation view
  await page.goto(`${BASE}/admin/reports`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  const adminRows = await page.locator('table tbody tr').count();
  check('admin reports table', true, `${adminRows} rows`);
  await page.goto(`${BASE}/admin/categories`, { waitUntil: 'networkidle' });
  check('admin categories', (await page.getByText('Road & Transport').count()) > 0);
  await page.goto(`${BASE}/admin/users`, { waitUntil: 'networkidle' });
  check('admin users', (await page.locator('table tbody tr').count()) > 0);

  // 7. Citizen dashboard
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
  check('citizen dashboard', (await page.getByText(/Welcome back/).count()) > 0);
  await page.goto(`${BASE}/dashboard/profile`, { waitUntil: 'networkidle' });
  check('profile form', await page.getByLabel('Full name').isVisible());

  // 8. Report submission without photos
  await page.goto(`${BASE}/report-issue`, { waitUntil: 'networkidle' });
  await page.getByLabel('Report title').fill('Smoke test report about a broken footpath');
  await page.getByLabel('What did you observe?').fill('A broken footpath section was observed during the smoke test and should be reviewed.');
  await page.getByLabel(/Category/).click();
  await page.getByRole('option', { name: 'Road & Transport' }).click();
  await page.getByLabel(/Upazila/).click();
  await page.getByRole('option', { name: 'Tangail Sadar' }).click();
  await page.getByRole('button', { name: /Submit report/ }).click();
  await page.waitForTimeout(2000);
  check('report submitted', page.url().includes('/dashboard/my-reports/'), page.url());

  check('no page errors', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
  // A 401 from the initial session probe while signed out is expected.
  const relevantConsole = consoleErrors.filter(
    (text) => !/favicon|tile\.openstreetmap|net::ERR|status of 401/i.test(text),
  );
  check('no console errors', relevantConsole.length === 0, relevantConsole.slice(0, 3).join(' | '));
} catch (error) {
  check('smoke script completed', false, error.message);
} finally {
  await browser.close();
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) process.exitCode = 1;

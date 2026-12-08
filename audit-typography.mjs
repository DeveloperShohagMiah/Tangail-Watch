import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await context.newPage();

for (const [name, path] of [
  ['home', '/'],
  ['about', '/about'],
  ['reports', '/reports'],
  ['report-issue', '/report-issue'],
  ['login', '/login'],
]) {
  await page.goto(`http://localhost:5173${path}`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `C:/Users/HP/AppData/Local/Temp/opencode/typo-${name}.png`, fullPage: false });
  console.log(name, 'captured');
}

await page.goto('http://localhost:5173/login', { waitUntil: 'domcontentloaded' });
await page.locator('input[type="email"]').fill('shohagmiah7474@gmail.com');
await page.locator('input[type="password"]').fill('Shohag344802@');
await page.locator('button[type="submit"]').click();
await page.waitForURL(/\/admin/, { timeout: 20000 });
for (const [name, path] of [
  ['admin-overview', '/admin'],
  ['admin-categories', '/admin/categories'],
  ['admin-notifications', '/admin/notifications'],
  ['dashboard', '/dashboard'],
]) {
  await page.goto(`http://localhost:5173${path}`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `C:/Users/HP/AppData/Local/Temp/opencode/typo-${name}.png`, fullPage: false });
  console.log(name, 'captured');
}

await browser.close();

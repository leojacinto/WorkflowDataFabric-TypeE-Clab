// Clab instances hibernate when idle ("Your instance is hibernating ... Wake"). Click Wake and wait until the login page answers.
const { chromium } = require('../headless-toolkit/node_modules/playwright-core');
const BASE = process.env.BASE_URL;
(async () => {
  const b = await chromium.launch({ headless: true }); const p = await (await b.newContext()).newPage();
  await p.goto(BASE + '/login.do', { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  for (let i = 0; i < 40; i++) {
    const txt = (await p.evaluate(() => document.body.innerText).catch(() => '')) || '';
    if (/hibernating/i.test(txt)) { console.log('hibernating, clicking Wake'); await p.getByRole('button', { name: /^Wake/i }).first().click({ timeout: 10000 }).catch(() => {}); await p.waitForTimeout(30000); await p.goto(BASE + '/login.do', { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {}); continue; }
    if (await p.locator('#user_name').count()) { console.log('AWAKE'); await b.close(); return; }
    await p.waitForTimeout(15000); await p.goto(BASE + '/login.do', { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  }
  console.log('still not awake'); await b.close(); process.exit(1);
})();

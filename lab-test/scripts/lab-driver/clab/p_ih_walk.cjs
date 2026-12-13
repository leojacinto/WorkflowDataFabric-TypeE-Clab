// Clab: walk the Forecast Variance agent wizard with Save and continue (roles included) until the Add triggers page is reached, so the human step of creating the trigger starts on a complete agent. Exits 1 if the Add triggers page is not reached.
const H = require('./human_clab.cjs');
const pickAdmin = async (page) => { for (let k = 0; k < 6; k++) { await page.keyboard.press('ArrowDown'); await page.waitForTimeout(300); } await page.keyboard.press('Enter'); await page.waitForTimeout(2500); };
(async () => {
  const id = (await H.rows('sn_aia_agent', 'name=Forecast Variance', 'sys_id', 1))[0].sys_id;
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/now/agent-studio/agent-setup/${id}`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await page.waitForTimeout(25000);
  const settle = async (ms) => { const b = page.getByRole('button', { name: /Save and (continue|test)/i }).first(); for (let k = 0; k < ms / 5000; k++) { if ((await b.count()) && (await b.isEnabled().catch(() => false))) return true; await page.waitForTimeout(5000); } return false; };
  await settle(180000); await H.clickText(page, 'Define the specialty', { exact: true }).catch(() => {}); await page.waitForTimeout(5000);
  let reached = false;
  for (let i = 1; i <= 12; i++) {
    if ((await page.getByText(/A trigger lets you launch an AI agent/i).count()) > 0) { reached = true; break; }
    if ((await page.getByText(/Read-only/i).count()) > 0) { H.log('ERROR: page is read-only, the application scope is not Forecast Variance'); break; }
    const btn = page.getByRole('button', { name: /Save and (continue|test)/i }).first(); if (!(await btn.count())) { H.log('no Save and continue button on step ' + i); break; }
    if (!(await settle(60000))) { const approved = (await page.getByText(/Approved role/i).count()) > 0; await page.mouse.click(approved ? 560 : 555, approved ? 456 : 432); await page.keyboard.press('Meta+A'); await page.keyboard.type('admin', { delay: 80 }); await page.waitForTimeout(4000); await pickAdmin(page); }
    await H.shot(page, 'walk_p' + i); H.log('step ' + i + ' continue enabled=' + await btn.isEnabled());
    await btn.click({ timeout: 60000 }).catch(() => H.log('click failed on step ' + i)); await page.waitForTimeout(8000);
    for (const re of [/Save updates/i, /Ignore and continue/i]) { const d = page.getByRole('button', { name: re }).first(); if (await d.count()) { await d.click().catch(() => {}); await page.waitForTimeout(6000); } }
  }
  await H.shot(page, 'walk_end'); H.log(reached ? 'AT ADD TRIGGERS PAGE' : 'ERROR: Add triggers page not reached');
  await browser.close(); await new Promise(r => setTimeout(r, 15000)); process.exit(reached ? 0 : 1);
})();

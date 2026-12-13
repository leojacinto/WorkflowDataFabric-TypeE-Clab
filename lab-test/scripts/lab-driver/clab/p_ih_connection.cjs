// Participant run, Integration Hub manual route, Connection Setup (clab guide steps 1 to 4): alias Get Expense Event > Connections > New, name and URL, Submit. Reads the connection back.
const H = require('./human_clab.cjs');
(async () => {
  const { browser, page } = await H.openBrowser();
  const step = async (n, fn) => { H.log('>>> ' + n); try { await fn(); } catch (e) { H.log('ERROR ' + n + ': ' + e.message.split('\n')[0]); await H.shot(page, 'pc_err_' + n.replace(/\W+/g, '_')); await browser.close(); process.exit(1); } };
  { const have = await H.rows('http_connection', 'connection_alias.name=Get Expense Event', 'name', 1); if (have.length) { H.log('CONNECTIONS ' + JSON.stringify(have) + ' (already exists)'); await browser.close(); process.exit(0); } }
  await step('open alias', async () => { await page.goto(`${H.BASE}/sys_alias_list.do?sysparm_query=name=Get Expense Event`, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(12000); await page.mouse.click(132, 122); await page.waitForTimeout(15000); });   // 2026-12-13: row click y 162 -> 122 (lef-dec-3841 list layout)
  await step('Connections > New', async () => { await page.getByText('Connections', { exact: true }).last().scrollIntoViewIfNeeded().catch(() => {}); await page.waitForTimeout(2500); await page.getByRole('button', { name: 'New', exact: true }).last().click(); await page.waitForTimeout(12000); await H.shot(page, 'pc_01_new_form'); });
  await step('fill and submit', async () => {
    await page.evaluate(() => { g_form.setValue('name', 'Get Expense Event'); g_form.setValue('connection_url', 'https://wdflab.servicenow.workers.dev'); }); await page.waitForTimeout(1500); await H.shot(page, 'pc_02_filled');
    await page.getByRole('button', { name: 'Submit', exact: true }).first().click(); await page.waitForTimeout(12000); await H.shot(page, 'pc_03_submitted');
  });
  const c = await H.rows('http_connection', 'connection_alias.name=Get Expense Event', 'name,connection_url,active', 5); H.log('CONNECTIONS ' + JSON.stringify(c)); if (!c.length) { H.log('ERROR: no connection was created for the alias'); await browser.close(); process.exit(1); }
  await browser.close(); await new Promise(r => setTimeout(r, 21000));
})();

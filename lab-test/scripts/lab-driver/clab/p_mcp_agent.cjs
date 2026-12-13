// Participant run, clab MCP chapter, part 1 (guide: AI Agent Configuration + Complete AI Agent configuration): duplicate "Forecast Variance", rename, save and continue through the wizard. One run, screenshots at every step.
const H = require('./human_clab.cjs');
const pickAdmin = async (page, H) => {
  for (let k = 0; k < 6; k++) { await page.keyboard.press('ArrowDown'); await page.waitForTimeout(300); } await page.keyboard.press('Enter'); await page.waitForTimeout(2500); H.log('picked role via keyboard: ' + ((await page.evaluate(() => document.body.innerText)).match(/Approved role\(s\)[^\n]*\n[^\n]*/) || [''])[0].replace(/\s+/g, ' '));
  if (await page.getByRole('button', { name: /Save and (continue|test)/i }).first().isEnabled().catch(() => false)) return true;
  for (let k = 0; k < 8; k++) {
    const marks = page.locator('mark'); const n = await marks.count();
    for (let i = 0; i < n; i++) { const t = await marks.nth(i).evaluate(e => (e.parentElement.innerText || '').trim()).catch(() => ''); if (t === 'admin') { await marks.nth(i).click({ timeout: 5000 }).catch(() => {}); return true; } }
    await page.mouse.move(560, 620); await page.mouse.wheel(0, 150); await page.waitForTimeout(800);
  }
  H.log('admin option not found'); return false;
};
const NEW = 'Forecast Variance Neon MCP Lab';
(async () => {
  const { browser, page } = await H.openBrowser();
  const fail = async (n, e) => { H.log('ERROR ' + n + ': ' + e.message.split('\n')[0]); await H.shot(page, 'pm_err_' + n.replace(/\W+/g, '_')); await browser.close(); process.exit(1); };
  const step = async (n, fn) => { H.log('>>> ' + n); try { await fn(); } catch (e) { await fail(n, e); } };
  // 2026-12-13: the premade Forecast Variance agent is type internal, so the AI agents list (fixed filter Chat) does not show it. Duplicate from its own setup page: three-dot menu > Duplicate.
  await step('duplicate', async () => {
    await page.goto(`${H.BASE}/now/agent-studio/agent-setup/fbc138e23b38b2d062f31831a3e45a65`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await page.waitForTimeout(25000); await H.shot(page, 'pm_01_agent');
    await page.mouse.click(1552, 130); await page.waitForTimeout(2500); await H.shot(page, 'pm_02_menu');
    await page.mouse.click(1517, 162); await page.waitForTimeout(6000); await H.shot(page, 'pm_02_dialog');
    const d = page.getByRole('button', { name: 'Duplicate', exact: true }); if (await d.count()) await d.last().click({ timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(15000); await H.shot(page, 'pm_03_wizard1');
  });
  await step('rename', async () => { await page.mouse.click(555, 478); await page.keyboard.press('Meta+A'); await page.keyboard.type(NEW, { delay: 30 }); await page.keyboard.press('Tab'); await page.waitForTimeout(1500); await H.shot(page, 'pm_04_renamed'); });
  for (let i = 1; i <= 8; i++) {
    const done = await (async () => {
      const btn = page.getByRole('button', { name: /Save and (continue|test)/i }).first(); if (!(await btn.count())) return true;
      const label = await btn.innerText(); H.log('page ' + i + ' button: ' + label.trim() + ' enabled=' + await btn.isEnabled());
      if (!(await btn.isEnabled())) {
        const approved = (await page.getByText(/Approved role/i).count()) > 0;
        await page.mouse.click(approved ? 560 : 555, approved ? 456 : 432); await page.keyboard.press('Meta+A'); await page.keyboard.type('admin', { delay: 80 }); await page.waitForTimeout(4000); await H.shot(page, 'pm_role' + i);
        await pickAdmin(page, H); await page.waitForTimeout(2500);
      }
      await H.shot(page, 'pm_p' + i);
      if (/test/i.test(label)) return true;
      await btn.click({ timeout: 15000 }); await page.waitForTimeout(8000);
      for (const re of [/Save updates/i, /Ignore and continue/i]) { const d = page.getByRole('button', { name: re }).first(); if (await d.count()) { await d.click().catch(() => {}); await page.waitForTimeout(6000); } }
      return false;
    })();
    if (done) break;
  }
  H.log('URL ' + page.url()); await H.shot(page, 'pm_end'); await browser.close();
})();

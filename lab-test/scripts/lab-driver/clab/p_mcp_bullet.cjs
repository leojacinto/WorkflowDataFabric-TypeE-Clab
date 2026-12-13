// Participant run, MCP chapter step 4: add the MCP bullet under Step 2 of the list of steps, save, read the instructions back.
const H = require('./human_clab.cjs');
const BULLET = '- Also run the MCP tool "Get Details via Neon MCP" as a secondary check. Only return one entry (limit = 1). Columns should be ["COST_CENTER", "ACTUAL_AMOUNT_USD", "BASELINE_AMOUNT_USD", "VARIANCE", "VARIANCE_PCT"]';
(async () => {
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/now/agent-studio/agent-setup/${process.env.SETUP_ID}`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await page.waitForTimeout(25000);
  await H.clickText(page, 'Define the specialty', { exact: true }).catch(() => {}); await page.waitForTimeout(6000);
  const tas = page.locator('textarea'); const n = await tas.count(); let done = false;
  for (let i = 0; i < n; i++) {
    const v = await tas.nth(i).inputValue(); if (!/(^|\n)\s*(Step )?3[.:]/.test(v)) continue; if (v.includes('Get Details via Neon MCP')) { done = true; break; }
    const idx = v.search(/\n\s*(Step )?3[.:]/) + 1; const before = v.slice(0, idx).replace(/\s+$/, ''); const nv = before + '\n' + BULLET + '\n\n' + v.slice(idx);
    await tas.nth(i).fill(nv); await page.waitForTimeout(1500); done = true; break;
  }
  H.log('bullet inserted: ' + done); await H.shot(page, 'pbl_01_inserted');
  await page.getByRole('button', { name: /Save and continue/i }).first().click({ timeout: 15000 }); await page.waitForTimeout(8000);
  for (const re of [/Save updates/i, /Ignore and continue/i]) { const d = page.getByRole('button', { name: re }).first(); if (await d.count()) { await d.click().catch(() => {}); await page.waitForTimeout(6000); } }
  await H.shot(page, 'pbl_02_saved');
  const v = await H.rows('sn_aia_agent', 'sys_id=' + process.env.SETUP_ID, 'instructions', 1); const ok = v.length > 0 && String(v[0].instructions).includes('Get Details via Neon MCP'); H.log('instructions contain bullet: ' + ok);
  await browser.close(); await new Promise(r => setTimeout(r, 21000));
  if (!done || !ok) { H.log('BULLET FAILED'); process.exit(1); }
})();

// New AI Agent Studio: open the agent AGENT_NAME, add the MCP bullet under step 2 of the instructions and save, like a participant (headless). UNTESTED: derived from aiax_edit.cjs without the rename and without adding a tool.
const H = require('./human_clab.cjs');
const COPY = process.env.AGENT_NAME || 'Forecast Variance QC';
const BULLET = '- Also run the MCP tool "Get Details via Neon MCP" as a secondary check. Only return one entry (limit = 1). Columns should be ["COST_CENTER", "ACTUAL_AMOUNT_USD", "BASELINE_AMOUNT_USD", "VARIANCE", "VARIANCE_PCT"]';
(async () => {
  const { browser, page } = await H.openBrowser();
  try {
    const ag = (await H.rows('sn_aia_agent', 'name=' + COPY, 'sys_id,name', 1))[0]; if (!ag) throw new Error('agent not found: ' + COPY);
    await page.goto(`${H.BASE}/aiux/aia/agent/${ag.sys_id}/visualize`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await page.waitForTimeout(45000);
    await page.getByRole('button', { name: 'Edit' }).first().click({ timeout: 25000 }); await page.waitForTimeout(10000);
    await page.mouse.click(740, 704); await page.keyboard.press('End'); await page.waitForTimeout(800); await page.keyboard.press('Enter'); await page.keyboard.type(BULLET, { delay: 4 }); await page.waitForTimeout(1500);
    await H.shot(page, 'aiab_01_bullet'); await page.getByRole('button', { name: 'Save', exact: true }).first().click({ timeout: 15000 }); await page.waitForTimeout(12000); await H.shot(page, 'aiab_02_saved');
    H.log('######## MCP BULLET DONE');
  } catch (e) { H.log('ERROR ' + e.message.split('\n')[0]); H.log('######## MCP BULLET FAILED'); await H.shot(page, 'aiab_error').catch(() => {}); }
  await browser.close();
})();

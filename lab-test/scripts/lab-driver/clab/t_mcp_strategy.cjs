// Clab TEST stand-in for the guide's troubleshooting step (AI Agents list, Strategy cell set to ReAct): the new studio clears Strategy on save, so set it to ReAct through REST on Forecast Variance and on the MCP agent copy (whichever exist). The guide keeps this as a human step.
const H = require('./human_clab.cjs');
(async () => {
  const s = (await H.rows('sn_aia_strategy', 'name=ReAct', 'sys_id', 1))[0]; if (!s) { H.log('ERROR: ReAct strategy not found'); process.exit(1); }
  let done = 0;
  for (const name of ['Forecast Variance', 'Forecast Variance Neon MCP Lab']) {
    const a = (await H.rows('sn_aia_agent', 'name=' + name, 'sys_id', 1))[0]; if (!a) { H.log('skip ' + name + ' (not found)'); continue; }
    const r = await H.rest('PATCH', 'table/sn_aia_agent/' + a.sys_id, { strategy: s.sys_id }); H.log('STRATEGY SET ' + name + ' http=' + r.status); if (r.status === 200) done++;
  }
  await new Promise(x => setTimeout(x, 21000)); process.exit(done ? 0 : 1);
})();

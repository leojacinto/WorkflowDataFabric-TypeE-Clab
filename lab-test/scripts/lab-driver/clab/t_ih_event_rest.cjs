// Clab TEST stand-in for the guide step "Flow Execution" (subflow Test creates the event): insert the guide's event through REST in one POST with owner and vendor so the saved trigger fires, then wait for a plan created after it. Test data only; the lab step stays a human step in Workflow Studio.
const H = require('./human_clab.cjs');
const T = 'x_snc_forecast_v_0_expense_transaction_event', ID = 'EXP-2025-IT-002-1007-01';
(async () => {
  for (const e of await H.rows(T, '', 'sys_id', 50)) await H.rest('DELETE', `table/${T}/${e.sys_id}`);
  const fid = ((await H.rest('GET', 'table/sn_aia_trigger_configuration?sysparm_limit=1&sysparm_fields=trigger_flow&sysparm_query=' + encodeURIComponent('name=Create New Expense Transaction Event^active=true'))).result[0] || {}).trigger_flow; const flowId = fid && fid.value; if (!flowId) { H.log('ERROR: trigger flow not found'); process.exit(1); }
  const since = H.utc();
  const c = await H.rest('POST', `table/${T}`, { event_id: ID, cost_center: 'CC_IT_001', amount_usd: '5200.75', vendor: 'Amazon Web Services', owner: '6816f79cc0a8016401c5a33be04be441' });
  H.log('EVENT CREATED http=' + c.status);
  let ok = false;
  for (let i = 0; i < 24; i++) {
    const p = (await H.rows('sn_aia_execution_plan', `sys_created_on>${since}^ORDERBYDESCsys_created_on`, 'sys_id,state,objective,sys_created_on', 1))[0];
    const f = (await H.rows('sys_flow_context', `flow=${flowId}^sys_created_on>${since}`, 'state,sys_created_on', 1))[0];
    H.log('POLL ' + i + ' flow=' + JSON.stringify(f || null) + ' plan=' + JSON.stringify(p ? [p.state, p.sys_created_on] : null));
    if (p && /completed/i.test(p.state)) { H.log('PLAN COMPLETED'); ok = true; break; }
    await new Promise(r => setTimeout(r, 30000));
  }
  if (!ok) H.log('ERROR: no agent plan completed after the event');
  await new Promise(r => setTimeout(r, 21000)); process.exit(ok ? 0 : 1);
})();

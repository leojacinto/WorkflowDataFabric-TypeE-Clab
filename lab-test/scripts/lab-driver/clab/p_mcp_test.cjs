// Clab MCP chapter, "Test and review Custom AI Agent": MANUAL step (2026-12-13). The test is run by hand in AI Agent Studio; this script emails the exact link and values, then waits and proves it by REST:
// a plan created after the start, state completed, with the task "Get Details via Neon MCP" = success. It never drives the browser and never creates the event.
const { execFileSync } = require('child_process'); const path = require('path'); const H = require('./human_clab.cjs');
const EVT = 'x_snc_forecast_v_0_expense_transaction_event', AGENT = process.env.MCP_AGENT || 'Forecast Variance Neon MCP Lab', ID = 'EXP-2025-IT-002-1007-01';
(async () => {
  if (!(await H.rows(EVT, 'event_id=' + ID, 'sys_id', 1)).length) { H.log('ERROR event ' + ID + ' is missing: do the Integration Hub Flow Execution step first'); process.exit(1); }
  const a = (await H.rows('sn_aia_agent', 'name=' + AGENT, 'sys_id', 1))[0]; if (!a) { H.log('ERROR agent ' + AGENT + ' not found'); process.exit(1); }
  const tool = (await H.rows('sn_aia_agent_tool_m2m', 'agent=' + a.sys_id + '^name=Get Details via Neon MCP^active=true', 'sys_created_on', 1))[0]; if (!tool) { H.log('ERROR the agent has no tool Get Details via Neon MCP: do the tool step first'); process.exit(1); }
  const since = tool.sys_created_on; // a test run counts if it was started after the tool was added, even if you ran it before this script reached this step const url = H.BASE + '/now/agent-studio/agent-setup/' + a.sys_id;
  const url = H.BASE + '/now/agent-studio/agent-setup/' + a.sys_id;
  const MSG = 'Run the test, then I continue by myself.\n1. Open: ' + url + '\n2. Click Run test (top right), Single test.\n3. Objective: Help me process ' + ID + '\n4. Click Run single test and wait for Completed.';
  H.log('WAITING for the hand-run test:\n' + MSG);
  if (!process.env.NO_NOTIFY) { try { execFileSync(path.resolve(__dirname, '../../../../scripts/notify.sh'), ['Waiting for you: run the MCP test on ' + H.BASE.replace('https://', ''), MSG]); } catch (e) { H.log('notify failed'); } }
  let pl = null, tasks = [], ok = false;
  for (let i = 0; i < 80 && !ok; i++) {
    await new Promise(x => setTimeout(x, 30000));
    try {
      pl = (await H.rows('sn_aia_execution_plan', `objectiveLIKE${ID}^sys_created_on>${since}^state=completed^ORDERBYDESCsys_created_on`, 'sys_id,state', 1))[0];
      if (pl) { tasks = await H.rows('sn_aia_execution_task', 'execution_plan=' + pl.sys_id, 'type,status,description', 20); ok = tasks.some(x => /Get Details via Neon MCP/i.test(x.description) && /success/i.test(x.status)); }
    } catch (e) { H.log('check failed, will retry: ' + e.message.split('\n')[0]); }
  }
  H.log('TASKS ' + JSON.stringify(tasks.map(x => [x.type, x.status, String(x.description).slice(0, 40)])));
  if (!ok) { H.log('ERROR no completed plan with a successful Get Details via Neon MCP task after 40 minutes'); process.exit(1); }
  H.log('MCP TEST PASSED ' + H.BASE + '/now/agent-studio/playground/params/execution-plan/' + pl.sys_id); process.exit(0);
})();

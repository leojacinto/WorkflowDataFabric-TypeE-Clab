// Clab MCP chapter, guide steps 5 to 10 (add the MCP server tool to the agent): MANUAL step (2026-12-13). Done by hand in AI Agent Studio; this script emails the exact link and values, then waits and proves it by REST:
// the agent has exactly one tool named "Get Details via Neon MCP" whose description holds the Neon project id and the SQL. It never drives the browser. Needs SETUP_ID (the agent sys_id).
const { execFileSync } = require('child_process'); const path = require('path'); const H = require('./human_clab.cjs');
const NAME = 'Get Details via Neon MCP', SETUP_ID = process.env.SETUP_ID;
if (!/^[0-9a-f]{32}$/.test(SETUP_ID || '')) { H.log('ERROR SETUP_ID missing'); process.exit(1); }
const state = async () => {
  const m = await H.rows('sn_aia_agent_tool_m2m', 'agent=' + SETUP_ID + '^active=true', 'name,description', 40);
  const hit = m.filter(x => x.name === NAME);
  return { ok: hit.length === 1 && /bitter-lab-28038915/.test(hit[0].description || '') && /SELECT/i.test(hit[0].description || ''), found: hit.length, names: m.map(x => x.name) };
};
(async () => {
  const MSG = 'Add the MCP tool to the agent, then I continue by myself.\n1. Open: ' + H.BASE + '/now/agent-studio/agent-setup/' + SETUP_ID + '\n2. Add tools and information > Add tool > MCP server tool.\n3. Server: Neon MCP Lab. Select tool: Run SQL (not Run SQL Transaction).\n4. Name: ' + NAME + '\n5. Description: project_id: bitter-lab-28038915 (snake_case, not projectId)\n   sql: SELECT cost_center, actual_amount_usd, baseline_amount_usd, variance, variance_pct FROM "VARIANCE_BASELINE_V" WHERE cost_center = \'{{cost_center}}\' LIMIT 1\n6. Execution mode: Autonomous. Save, then Add, then Save on the agent.';
  let r = await state(); H.log('TOOLS ' + JSON.stringify(r.names));
  if (!r.ok) { H.log('WAITING for the hand-added tool:\n' + MSG); if (!process.env.NO_NOTIFY) { try { execFileSync(path.resolve(__dirname, '../../../../scripts/notify.sh'), ['Waiting for you: add the MCP tool on ' + H.BASE.replace('https://', ''), MSG]); } catch (e) { H.log('notify failed'); } } }
  for (let i = 0; i < 80 && !r.ok; i++) { await new Promise(x => setTimeout(x, 30000)); try { r = await state(); } catch (e) { H.log('check failed, will retry: ' + e.message.split('\n')[0]); } }
  H.log(r.ok ? 'TOOL OK' : 'ERROR tool missing or wrong after 40 minutes (found ' + r.found + ')'); process.exit(r.ok ? 0 : 1);
})();

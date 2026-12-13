// Clab human step: the Integration Hub trigger is created by hand (guide step). Emails the operator, then waits up to 40 minutes for it: active, condition vendorISNOTEMPTY, objective containing ${event_id}.
const { execFileSync } = require('child_process'); const path = require('path'); const H = require('./human_clab.cjs');
// 2026-12-13 quality of life: the message carries clickable links and numbered steps, built from the instance (agent id and trigger record by REST).
let MSG = 'Create the trigger on the Forecast Variance agent: Created, name Create New Expense Transaction Event, objective Review expense event ${event_id}, ON, table Expense Transaction Event, Vendor is not empty, Sys_user Owner, then Save and continue.';
const buildMsg = async () => { try {
  const a = (await H.rows('sn_aia_agent', 'name=Forecast Variance', 'sys_id', 1))[0]; const t = (await H.rows('sn_aia_trigger_configuration', 'name=Create New Expense Transaction Event', 'sys_id', 1))[0];
  MSG = 'Set the trigger objective, then I continue by myself.\n' + (t ? '1. Open the trigger: ' + H.BASE + '/sn_aia_trigger_configuration.do?sys_id=' + t.sys_id + '\n   Set Objective to: Review expense event ${event_id}  (Active ON, condition Vendor is not empty, table Expense Transaction Event, run as Sys_user Owner)\n   Click Update.\n' : '1. Open the agent and add the trigger: ' + (a ? H.BASE + '/aiux/aia/agent/' + a.sys_id + '/visualize' : 'AI Agent Studio > Forecast Variance') + '\n   Name Create New Expense Transaction Event, objective Review expense event ${event_id}, ON, table Expense Transaction Event, Vendor is not empty, Sys_user Owner, Save.\n') + '2. Nothing else. The scope picker must be Forecast Variance if the form is read-only.';
} catch (e) { H.log('could not build links: ' + e.message.split('\n')[0]); } };
const good = async () => { const t = await H.rows('sn_aia_trigger_configuration', 'name=Create New Expense Transaction Event^active=true', 'name,condition,objective_template', 2); return { ok: t.length === 1 && /vendorISNOTEMPTY/i.test(t[0].condition || '') && /event_id/.test(t[0].objective_template || ''), t }; };
(async () => {
  await buildMsg(); let r = await good(); H.log('TRIGGERS ' + JSON.stringify(r.t));
  if (!r.ok && !process.env.NO_NOTIFY) { try { execFileSync(path.resolve(__dirname, '../../../../scripts/notify.sh'), ['Waiting for you: set the trigger objective on ' + H.BASE.replace('https://', ''), MSG]); } catch (e) { H.log('notify failed'); } H.log('WAITING for the hand-made trigger: ' + MSG); }
  if (!r.ok) H.log('WAITING for the hand-made trigger: ' + MSG);
  for (let i = 0; i < 80 && !r.ok; i++) { await new Promise(x => setTimeout(x, 30000)); try { r = await good(); } catch (e) { H.log('check failed, will retry: ' + e.message.split('\n')[0]); } }
  H.log(r.ok ? 'TRIGGER OK' : 'ERROR: trigger missing or wrong after 40 minutes'); process.exit(r.ok ? 0 : 1);
})();

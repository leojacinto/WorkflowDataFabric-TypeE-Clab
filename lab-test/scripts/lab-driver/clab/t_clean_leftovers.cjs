// Clab TEST hygiene: deleting the app leaves global records behind (the HTTP connection "Get Expense Event" has no alias afterwards) and a rerun then fails to create it. Remove orphaned copies before the Integration Hub stages. Not a lab step: a fresh instance has none.
const H = require('./human_clab.cjs');
(async () => {
  const c = await H.rows('http_connection', 'name=Get Expense Event^connection_aliasISEMPTY', 'sys_id', 10);
  for (const x of c) H.log('DELETED orphan connection ' + x.sys_id + ' http=' + (await H.rest('DELETE', 'table/http_connection/' + x.sys_id)).status);
  H.log('LEFTOVERS CLEANED ' + c.length); await new Promise(r => setTimeout(r, 21000));
})();

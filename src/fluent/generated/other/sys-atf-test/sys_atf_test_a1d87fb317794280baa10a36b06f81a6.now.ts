import { Test } from '@servicenow/sdk/core'

Test(
    {
        $id: Now.ID['a1d87fb317794280baa10a36b06f81a6'],
        name: 'Integration Hub',
        description:
            'Reads scope Forecast Variance agents, tool associations, trigger configuration, and each agent’s newest execution plan. Requires one agent with all four named tools, its newest plan Completed and nonempty tool tasks all success, plus an active event-table trigger with trigger_flow.',
        failOnServerError: true,
    },
    (atf) => {
        atf.server.runServerSideScript({
            $id: Now.ID['7ffa8a4eb058403bb3130d36758a5855'],
            script: `(function(stepResult, assertEqual) {
var scope = 'a4fd2da13bf8be5062f31831a3e45ac9';
var actuals = [], failures = [];
function log(label, actual) { actuals.push(label + ': ' + JSON.stringify(actual)); }
function check(label, ok, expected, actual) {
    log(label, { result: ok ? 'PASS' : 'FAIL', expected: expected, actual: actual });
    if (!ok) failures.push(label + ' expected ' + expected + '; actual ' + JSON.stringify(actual));
}
function run(label, fn) {
    try { fn(); } catch (e) {
        var message = String(e.message || e);
        log(label, { result: 'FAIL', error: message });
        failures.push(label + ': ' + message);
    }
}
function rows(table, conditions, fields, newest) {
    var gr = new GlideRecord(table);
    if (!gr.isValid()) throw new Error('Invalid or inaccessible table: ' + table);
    for (var i = 0; i < fields.length; i++) {
        if (!gr.isValidField(fields[i])) throw new Error('Invalid field: ' + table + '.' + fields[i]);
    }
    for (var j = 0; j < conditions.length; j++) {
        var c = conditions[j];
        if (!gr.isValidField(c[0])) throw new Error('Invalid query field: ' + table + '.' + c[0]);
        gr.addQuery(c[0], c[1], c[2]);
    }
    if (newest) gr.orderByDesc('sys_created_on');
    gr.orderByDesc('sys_id');
    gr.query();
    var result = [];
    while (gr.next()) {
        var row = { sys_id: String(gr.getUniqueValue()) };
        for (var k = 0; k < fields.length; k++) row[fields[k]] = String(gr.getValue(fields[k]) || '');
        result.push(row);
        if (newest) break;
    }
    return result;
}
function truth(value) { return value === '1' || value === 'true'; }
function done() {
    var report = actuals.join('\\n') + '\\nFailures: ' + JSON.stringify(failures);
    stepResult.setOutputMessage(report);
    assertEqual({ name: 'All verification subchecks pass: ' + failures.join(' | '), shouldbe: 0, value: failures.length });
    return failures.length === 0;
}

run('Integration Hub agent and execution', function() {
    var agents = rows('sn_aia_agent', [['sys_scope', '=', scope], ['name', 'CONTAINS', 'Forecast Variance']], ['name']);
    check('Scope Forecast Variance agent exists', agents.length > 0, 'at least one matching agent', agents);
    var required = ['Extract Cost Center', 'Budget Variance Analysis', 'Search for Cost Center History', 'Search for Expense Transactions History'];
    var withTools = [], completed = [], successful = [], details = [];
    agents.forEach(function(agent) {
        run('Agent ' + agent.sys_id, function() {
            var links = rows('sn_aia_agent_tool_m2m', [['agent', '=', agent.sys_id]], ['name', 'active', 'tool']);
            var tools = [];
            links.forEach(function(link) {
                var linked = rows('sn_aia_tool', [['sys_id', '=', link.tool]], ['name', 'type']);
                tools.push({ association: link, tool: linked });
            });
            var missing = required.filter(function(name) {
                return !tools.some(function(item) {
                    return item.tool.length > 0 && (item.association.name === name || item.tool[0].name === name);
                });
            });
            var plans = rows('sn_aia_execution_plan', [['agent', '=', agent.sys_id]], ['agent', 'state', 'status', 'sys_created_on'], true);
            var tasks = plans.length ? rows('sn_aia_execution_task', [['execution_plan', '=', plans[0].sys_id], ['type', '=', 'tool']], ['description', 'type', 'status']) : [];
            var bad = tasks.filter(function(task) { return task.status !== 'success'; });
            details.push({ agent: agent, tools: tools, missingTools: missing, newestPlan: plans, toolTasks: tasks, unsuccessfulTasks: bad });
            if (!missing.length) {
                withTools.push(agent.sys_id);
                if (plans.length && plans[0].state === 'completed') {
                    completed.push(agent.sys_id);
                    if (tasks.length > 0 && bad.length === 0) successful.push(agent.sys_id);
                }
            }
        });
    });
    log('Integration Hub candidate actuals', details);
    check('One agent has all four required tools', withTools.length > 0, 'at least one matching agent with all four tools', { agents: withTools, candidates: details });
    check('That agent newest plan is Completed', completed.length > 0, 'state=completed on newest plan of a four-tool agent', { agents: completed, candidates: details });
    check('That plan tool tasks all success', successful.length > 0, 'nonempty type=tool tasks, every status=success, on same completed newest plan', { agents: successful, candidates: details });
});
run('Event trigger', function() {
    var triggers = rows('sn_aia_trigger_configuration', [['sys_scope', '=', scope], ['target_table', '=', 'x_snc_forecast_v_0_expense_transaction_event']], ['name', 'active', 'target_table', 'trigger_flow']);
    check('Active event trigger with trigger_flow', triggers.some(function(t) { return truth(t.active) && t.trigger_flow !== ''; }), 'scope trigger active=true and trigger_flow populated', triggers);
});
done();
})(stepResult, assertEqual);`,
        })
    }
)

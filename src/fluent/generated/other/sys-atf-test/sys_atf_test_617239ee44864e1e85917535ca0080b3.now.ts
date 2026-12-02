import { Test } from '@servicenow/sdk/core'

Test(
    {
        $id: Now.ID['617239ee44864e1e85917535ca0080b3'],
        name: 'MCP',
        description:
            'Reads scope agents and linked type=mcp tools. For each MCP-equipped agent, selects its newest plan containing a tool task whose description contains Neon MCP or Get Details and requires all matching tasks in that plan to have status=success.',
        failOnServerError: true,
    },
    (atf) => {
        atf.server.runServerSideScript({
            $id: Now.ID['036f45002d574d6b86c04ce63e2303ce'],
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

run('MCP agents and plans', function() {
    var agents = rows('sn_aia_agent', [['sys_scope', '=', scope]], ['name']);
    var equipped = [], withPlan = [], successful = [], details = [];
    agents.forEach(function(agent) {
        run('MCP candidate ' + agent.sys_id, function() {
            var links = rows('sn_aia_agent_tool_m2m', [['agent', '=', agent.sys_id]], ['name', 'tool', 'active']);
            var mcpTools = [];
            links.forEach(function(link) {
                var tools = rows('sn_aia_tool', [['sys_id', '=', link.tool], ['type', '=', 'mcp']], ['name', 'type']);
                if (tools.length) mcpTools.push({ association: link, tool: tools[0] });
            });
            var detail = { agent: agent, mcpTools: mcpTools, newestMatchingPlan: [], matchingTasks: [] };
            details.push(detail);
            if (!mcpTools.length) return;
            equipped.push(agent.sys_id);
            var plans = rows('sn_aia_execution_plan', [['agent', '=', agent.sys_id]], ['agent', 'state', 'status', 'sys_created_on']);
            // Sorting plain snapshots avoids task creation time incorrectly determining the newest plan.
            plans.sort(function(a, b) {
                if (a.sys_created_on !== b.sys_created_on) return a.sys_created_on > b.sys_created_on ? -1 : 1;
                return a.sys_id > b.sys_id ? -1 : (a.sys_id < b.sys_id ? 1 : 0);
            });
            for (var i = 0; i < plans.length; i++) {
                var tasks = rows('sn_aia_execution_task', [['execution_plan', '=', plans[i].sys_id], ['type', '=', 'tool']], ['description', 'status', 'type']);
                var matching = tasks.filter(function(t) { return /Neon MCP|Get Details/i.test(t.description); });
                if (!matching.length) continue;
                detail.newestMatchingPlan = [plans[i]];
                detail.matchingTasks = matching;
                withPlan.push(agent.sys_id);
                if (matching.every(function(t) { return t.status === 'success'; })) successful.push(agent.sys_id);
                break;
            }
        });
    });
    log('MCP candidate actuals', details);
    check('Scope agent has type=mcp tool', equipped.length > 0, 'at least one existing scope agent with linked MCP tool', { agents: equipped, candidates: details });
    check('MCP agent has matching execution plan', withPlan.length > 0, 'same MCP-equipped agent has a plan with Neon MCP or Get Details tool task description', { agents: withPlan, candidates: details });
    check('Newest matching plan MCP tasks success', successful.length > 0, 'all matching tasks status=success in newest matching plan for same MCP-equipped agent', { agents: successful, candidates: details });
});
done();
})(stepResult, assertEqual);`,
        })
    }
)

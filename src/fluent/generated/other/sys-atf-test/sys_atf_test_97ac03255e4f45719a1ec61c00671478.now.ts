import { Test } from '@servicenow/sdk/core'

Test(
    {
        $id: Now.ID['97ac03255e4f45719a1ec61c00671478'],
        name: 'Baseline after install',
        description:
            'Reads table access flags, both active DocIntel flows, S4D, both search profiles, and scope agents. Asserts the clean installed baseline: no Forecast Variance agent and Studio Skills Assistant present.',
        failOnServerError: true,
    },
    (atf) => {
        atf.server.runServerSideScript({
            $id: Now.ID['5ba69ba41519436b912506ad703acb7e'],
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

var fullFlags = ['ws_access', 'create_access', 'read_access', 'alter_access', 'client_scripts_access'];
var tableChecks = [
    { name: 'x_snc_forecast_v_0_expense_transaction_event', flags: fullFlags },
    { name: 'x_snc_forecast_v_0_cost_center_budget_history', flags: fullFlags },
    { name: 'x_snc_forecast_v_0_expense_transactions', flags: ['read_access', 'ws_access'] }
];
tableChecks.forEach(function(spec) {
    run('Table ' + spec.name, function() {
        var found = rows('sys_db_object', [['name', '=', spec.name]], ['name'].concat(spec.flags));
        check('Table exists ' + spec.name, found.length === 1, 'one exact table', found);
        spec.flags.forEach(function(flag) {
            check(spec.name + '.' + flag, found.length === 1 && truth(found[0][flag]), 'true', found.length ? found[0][flag] : '<missing table>');
        });
    });
});
[
    'DocIntel Task Processing Flow - Expense Transaction Event - Process',
    'DocIntel Extract Values Flow - Expense Transaction Event - Extract'
].forEach(function(name) {
    run('DocIntel flow ' + name, function() {
        var found = rows('sys_hub_flow', [['sys_scope', '=', scope], ['name', '=', name]], ['name', 'active']);
        check('Active scope flow ' + name, found.some(function(f) { return truth(f.active); }), 'exists and active', found);
    });
});
run('ERP system', function() {
    var found = rows('sn_erp_integration_system', [['name', '=', 'S4D']], ['name']);
    check('S4D exists', found.length > 0, 'at least one S4D system', found);
});
['x_snc_forecast_v_0_forecast_variance', 'x_snc_forecast_v_0_forecast_variance_memos'].forEach(function(name) {
    run('Search profile ' + name, function() {
        var found = rows('ais_search_profile', [['name', '=', name]], ['name', 'sys_scope']);
        check('Search profile exists ' + name, found.length > 0, 'named profile exists', found);
    });
});
run('Baseline agents', function() {
    var forecast = rows('sn_aia_agent', [['sys_scope', '=', scope], ['name', 'STARTSWITH', 'Forecast Variance']], ['name']);
    var studio = rows('sn_aia_agent', [['name', '=', 'Studio Skills Assistant']], ['name']);
    check('No scope Forecast Variance agent', forecast.length === 0, 'zero prefix matches', forecast);
    check('Studio Skills Assistant exists', studio.length > 0, 'scope agent exists', studio);
});
done();
})(stepResult, assertEqual);`,
        })
    }
)

import { Test } from '@servicenow/sdk/core'

Test(
    {
        $id: Now.ID['7f1c155ce14c42cd8d1f4a27d727f59e'],
        name: 'Zero Copy SQL',
        description:
            'Discovers sys_db_object names starting x_snc_forecast_v_0_df_cc_summ_ and queries each actual table using GlideRecord. Asserts at least one such Data Fabric table exists and has at least 24 records.',
        failOnServerError: true,
    },
    (atf) => {
        atf.server.runServerSideScript({
            $id: Now.ID['0559541b24ef450cb35d0eae104ecce3'],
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

run('Data Fabric table discovery', function() {
    var tables = rows('sys_db_object', [['name', 'STARTSWITH', 'x_snc_forecast_v_0_df_cc_summ_']], ['name']);
    check('Data Fabric summary table exists', tables.length > 0, 'at least one prefix-matching table', tables);
    var counts = [], qualifying = [];
    tables.forEach(function(table) {
        run('Record count ' + table.name, function() {
            var gr = new GlideRecord(table.name);
            if (!gr.isValid()) throw new Error('Invalid or inaccessible table: ' + table.name);
            gr.query();
            var count = gr.getRowCount();
            counts.push({ table: table.name, count: count });
            if (count >= 24) qualifying.push(table.name);
        });
    });
    check('Data Fabric summary count', qualifying.length > 0, 'at least one discovered table with GlideRecord count >=24', { counts: counts, qualifying: qualifying });
});
done();
})(stepResult, assertEqual);`,
        })
    }
)

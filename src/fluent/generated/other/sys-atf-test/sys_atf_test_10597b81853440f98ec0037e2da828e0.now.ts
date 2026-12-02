import { Test } from '@servicenow/sdk/core'

Test(
    {
        $id: Now.ID['10597b81853440f98ec0037e2da828e0'],
        name: 'ERP clone',
        description:
            'Reads SAP Cost Center Lab models in this scope and their system references. Asserts a model distinct from the discovered packaged CP: Cost Center Function Call model is connected to S4D.',
        failOnServerError: true,
    },
    (atf) => {
        atf.server.runServerSideScript({
            $id: Now.ID['7630b34ceb9e4af3b71ca473d6ac8e9a'],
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

run('ERP clone', function() {
    // Discovered packaged CP: Cost Center (Function Call), not the separate Odata model.
    var packagedId = '474d07c6479da2108333b13b116d4397';
    var packaged = rows('sn_erp_integration_model', [['sys_id', '=', packagedId]], ['name', 'sys_scope', 'module']);
    log('Packaged source model excluded', { sys_id: packagedId, records: packaged });
    var systems = rows('sn_erp_integration_system', [['name', '=', 'S4D']], ['name']);
    check('S4D available for clone', systems.length > 0, 'S4D system exists', systems);
    var models = rows('sn_erp_integration_model', [['name', 'CONTAINS', 'SAP Cost Center Lab']], ['name', 'system', 'origin', 'origin_source', 'origin_scope']);
    var valid = models.filter(function(m) {
        return m.sys_id !== packagedId && systems.some(function(s) { return m.system === s.sys_id; });
    });
    check('SAP Cost Center Lab clone uses S4D', valid.length > 0, 'scope lab model distinct from packaged model with system referencing S4D', { models: models, qualifying: valid, excludedPackagedId: packagedId });
});
done();
})(stepResult, assertEqual);`,
        })
    }
)

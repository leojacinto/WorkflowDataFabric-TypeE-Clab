import { Test } from '@servicenow/sdk/core'

Test(
    {
        $id: Now.ID['e80162b41ac24e81a3df92a512e53c9f'],
        name: 'Document Intelligence',
        description:
            'Reads the warning_score_threshold, autofill_threshold, and straight_through_processing_threshold extractor properties from sys_properties. Asserts every property exists and has numeric value 0.01, logging each stored value.',
        failOnServerError: true,
    },
    (atf) => {
        atf.server.runServerSideScript({
            $id: Now.ID['8ac24a2e70ec40218b0df718ffa63212'],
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

['warning_score_threshold', 'autofill_threshold', 'straight_through_processing_threshold'].forEach(function(suffix) {
    var name = 'glide.platform_ml_di.doc_data_extractor.' + suffix;
    run(name, function() {
        var found = rows('sys_properties', [['name', '=', name]], ['name', 'value']);
        check(name, found.length === 1 && found[0].value !== '' && Number(found[0].value) === 0.01, 'one existing property with numeric value 0.01', found);
    });
});
done();
})(stepResult, assertEqual);`,
        })
    }
)

import { Test } from '@servicenow/sdk/core'

Test(
    {
        $id: Now.ID['b28deac2139d461a83415ab6957b6483'],
        name: 'XCC',
        description:
            'Reads connector configurations created in the preceding rolling 24 hours and their crawl jobs. Requires one and the same connector to have Finished Document (Full) and Finished User Mappings jobs; the time restriction is on connector creation, not job creation.',
        failOnServerError: true,
    },
    (atf) => {
        atf.server.runServerSideScript({
            $id: Now.ID['09c6dfb868d64e0085638f0b83b0ebb2'],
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

run('Recent connector crawls', function() {
    var now = new GlideDateTime();
    var cutoff = new GlideDateTime(now.getValue());
    cutoff.addDaysUTC(-1);
    log('Connector creation time window UTC', { from: cutoff.getValue(), through: now.getValue() });
    var connectors = rows('sn_ext_conn_base_connector_configuration', [['sys_created_on', '>=', cutoff.getValue()], ['sys_created_on', '<=', now.getValue()]], ['name', 'sys_created_on']);
    check('Connector created within last day', connectors.length > 0, 'at least one connector created within rolling 24 hours', connectors);
    var qualifying = [], details = [];
    connectors.forEach(function(connector) {
        run('Connector ' + connector.sys_id, function() {
            var jobs = rows('sn_ext_conn_connector_job', [['connector_configuration', '=', connector.sys_id], ['crawl_type', 'IN', 'content_full,principal_full']], ['connector_configuration', 'crawl_type', 'state', 'sys_created_on']);
            var documents = jobs.filter(function(job) { return job.crawl_type === 'content_full' && job.state === 'finished'; });
            var mappings = jobs.filter(function(job) { return job.crawl_type === 'principal_full' && job.state === 'finished'; });
            details.push({ connector: connector, jobs: jobs, finishedDocumentFull: documents, finishedUserMappings: mappings });
            if (documents.length > 0 && mappings.length > 0) qualifying.push(connector.sys_id);
        });
    });
    check('Same recent connector has both Finished crawls', qualifying.length > 0, 'one connector with state=finished jobs for crawl_type=content_full (Document Full) and principal_full (User Mappings)', { qualifyingConnectors: qualifying, candidates: details });
});
done();
})(stepResult, assertEqual);`,
        })
    }
)

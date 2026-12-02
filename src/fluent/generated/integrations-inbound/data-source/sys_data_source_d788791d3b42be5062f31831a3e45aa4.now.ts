import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['d788791d3b42be5062f31831a3e45aa4'],
    table: 'sys_data_source',
    data: {
        batch_size: 1000,
        connection_timeout: 0,
        connection_url: 'attachment://sys_data_source:d788791d3b42be5062f31831a3e45aa4/expense transactions 2025.xlsx',
        data_in_single_column: false,
        discard_arrays: true,
        enable_parallel_loading: false,
        expand_node_children: false,
        file_path: 'expense transactions 2025.xlsx',
        file_retrieval_method: 'Attachment',
        format: 'Excel',
        glide_keystore: false,
        header_row: 1,
        import_set_table_name: 'x_snc_forecast_v_0_expense_transactions',
        ldapprobe_result_set_rows: 200,
        name: 'expense transactions 2025.xlsx (Uploaded',
        offset: 0,
        oracle_port: '1521',
        oracle_sid: 'orcl',
        parallel_loading_script: `(function loadTasks(parallel_job_loader, data_source, import_log, last_success_import_time) {

	// Invoke third party API, create partitions and insert partitions info in parallel job table

})(parallel_job_loader, data_source, import_log, last_success_import_time);`,
        parsing_script:
            '// The input value can be accessed through the variables named "line", "lineNumber" and "result"// The function uses result variable to return parse result back. (function(line,lineNumber,result) {	// add code here})(line,lineNumber,result);',
        query: 'All Rows from Table',
        query_timeout: 0,
        scp_authentication: 'Username and Password',
        sheet_name: 1,
        sheet_number: 1,
        support_pagination: false,
        type: 'File',
        use_batch_import: false,
        use_import_connection_alias: false,
        use_integrated_authentication: false,
        use_last_run_datetime: false,
        zipped: false,
    },
})

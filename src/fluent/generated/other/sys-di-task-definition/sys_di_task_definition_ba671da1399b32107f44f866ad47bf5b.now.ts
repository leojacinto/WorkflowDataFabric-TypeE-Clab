import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['ba671da1399b32107f44f866ad47bf5b'],
    table: 'sys_di_task_definition',
    data: {
        active: 'true',
        autofill: 'false',
        autofill_threshold: '0.01',
        capability: 'doc_qna',
        component_version: '102',
        display_name: 'Expense Transaction Event',
        document_config: 'eaf4020fffe2621087f570dd03cb140f',
        document_type: '0a13c28bffe2621087f570dd03cb14d9',
        regional_hub_enabled: 'true',
        state: 'current',
        stp_autofill_threshold: '0.7',
        stp_enabled: 'true',
        sys_domain: 'global',
        target_table: 'x_snc_forecast_v_0_expense_transaction_event',
        warning_threshold: '0.01',
        workflow_solutions_names_initialized: 'false',
    },
})

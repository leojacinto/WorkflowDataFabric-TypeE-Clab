import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['e2281525399b32107f44f866ad47bf3a'],
    table: 'sys_di_integration_setup',
    data: {
        create_flow: 'false',
        flow: 'c1ad7d1de15772107f447756abe0cb2e',
        name: 'Extract',
        sys_domain: 'global',
        target_table: 'x_snc_forecast_v_0_expense_transaction_event',
        task_definition: 'ba671da1399b32107f44f866ad47bf5b',
        type: 'extract_values',
    },
})

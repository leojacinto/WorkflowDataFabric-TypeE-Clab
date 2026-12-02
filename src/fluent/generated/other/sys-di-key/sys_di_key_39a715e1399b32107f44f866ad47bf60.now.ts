import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['39a715e1399b32107f44f866ad47bf60'],
    table: 'sys_di_key',
    data: {
        active: 'true',
        description: 'Cost Center',
        display_name: 'Cost Center',
        group_index: '1',
        key_group: '79a791e1399b32107f44f866ad47bf61',
        mandatory: 'true',
        metadata: '{"hybridFieldType":"Table","key_prediction_type":"extraction"}',
        name: 'Cost Center',
        order: '1',
        sys_domain: 'global',
        target_field: 'cost_center',
        target_table: 'x_snc_forecast_v_0_expense_transaction_event',
        task_definition: 'ba671da1399b32107f44f866ad47bf5b',
        total_used_positive_samples: '0',
        type: 'Text',
    },
})

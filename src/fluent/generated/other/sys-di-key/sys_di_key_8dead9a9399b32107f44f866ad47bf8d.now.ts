import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['8dead9a9399b32107f44f866ad47bf8d'],
    table: 'sys_di_key',
    data: {
        active: 'true',
        description: 'Event ID',
        display_name: 'Event ID',
        group_index: '4',
        key_group: '79a791e1399b32107f44f866ad47bf61',
        mandatory: 'false',
        metadata: '{"key_prediction_type":"question","hybridFieldType":"QuestionGroup"}',
        name: 'Event ID',
        order: '4',
        sys_domain: 'global',
        target_field: 'event_id',
        target_table: 'x_snc_forecast_v_0_expense_transaction_event',
        task_definition: 'ba671da1399b32107f44f866ad47bf5b',
        total_used_positive_samples: '0',
        type: 'Text',
    },
})

import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['79a791e1399b32107f44f866ad47bf61'],
    table: 'sys_di_key_group',
    data: {
        active: 'true',
        description: 'Expense Transaction Event',
        display_name: 'Expense Transaction Event',
        is_list: 'true',
        mandatory: 'false',
        parent_mapping_to_field: 'owner',
        sys_domain: 'global',
        target_table: 'x_snc_forecast_v_0_expense_transaction_event',
        task_definition: 'ba671da1399b32107f44f866ad47bf5b',
        type: 'table',
    },
})

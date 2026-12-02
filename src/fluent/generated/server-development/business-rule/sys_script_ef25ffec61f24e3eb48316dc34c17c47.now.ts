import { BusinessRule } from '@servicenow/sdk/core'

BusinessRule({
    $id: Now.ID['ef25ffec61f24e3eb48316dc34c17c47'],
    name: 'Set Expense Event Owner',
    table: 'x_snc_forecast_v_0_expense_transaction_event',
    when: 'before',
    action: ['insert'],
    script: Now.include('./sys_script_ef25ffec61f24e3eb48316dc34c17c47.server.js'),
})

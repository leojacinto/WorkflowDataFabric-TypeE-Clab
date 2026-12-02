import { Flow, wfa, trigger } from '@servicenow/sdk/automation'

Flow(
    {
        $id: Now.ID['c1ad7d1de15772107f447756abe0cb2e'],
        name: 'DocIntel Extract Values Flow - Expense Transaction Event - Extract',
        internalName: 'docintel_extract_values_flow__expense_transaction_event__extract',
        runAs: 'system',
        masterSnapshot: 'bc1e3d5de15772107f447756abe0cbcc',
    },
    wfa.trigger(
        trigger.record.updated,
        {
            $id: Now.ID['d9ad7d1de15772107f447756abe0cb88'],
        },
        {
            table: 'sys_di_task',
            condition:
                'statusCHANGESTODone^source_table=x_snc_forecast_v_0_variance_task^task_definition=ba671da1399b32107f44f866ad47bf5b',
            run_on_extended: 'false',
            run_flow_in: 'any',
            run_when_user_list: [],
            run_when_setting: 'both',
            run_when_user_setting: 'any',
            trigger_strategy: 'every',
        }
    ),
    (_params) => {
        const actionInstance_1 = wfa.action(
            'c6c86f5feb702110f2549bf12a52285d',
            {
                $id: Now.ID['9dad7d1de15772107f447756abe0cb85'],
                uuid: '76d07b30-a860-43a9-8a9a-022006e43fb0',
            },
            {
                task: wfa.dataPill(_params.trigger.current, 'reference'),
            }
        )
        wfa.action(
            '54b8ab5feb702110f2549bf12a5228b6',
            {
                $id: Now.ID['d1ad7d1de15772107f447756abe0cb87'],
                uuid: '85639730-06d1-40d7-b0ff-6be14681c8ae',
            },
            {
                extracted_values: wfa.dataPill(actionInstance_1.result, 'json'),
                task: wfa.dataPill(_params.trigger.current, 'reference'),
                // @ts-ignore
                target_record: wfa.dataPill(_params.trigger.current.source_record, 'document_id'),
            }
        )
    }
)

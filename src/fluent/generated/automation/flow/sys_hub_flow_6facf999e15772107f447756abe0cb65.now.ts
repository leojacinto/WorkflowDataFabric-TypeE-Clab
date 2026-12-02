import { Flow, wfa, trigger } from '@servicenow/sdk/automation'

Flow(
    {
        $id: Now.ID['6facf999e15772107f447756abe0cb65'],
        name: 'DocIntel Task Processing Flow - Expense Transaction Event - Process',
        internalName: 'docintel_task_processing_flow__expense_transaction_event__process',
        description: 'DocDataExtractor Flow Template for processing a task',
        masterSnapshot: 'd49d791de15772107f447756abe0cbd7',
    },
    wfa.trigger(
        trigger.record.createdOrUpdated,
        {
            $id: Now.ID['e50d75d9e15772107f447756abe0cb91'],
        },
        {
            table: 'x_snc_forecast_v_0_variance_task',
            condition: 'state=2',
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
            'dc85af9beb702110f2549bf12a5228d6',
            {
                $id: Now.ID['b3acf999e15772107f447756abe0cbe8'],
                uuid: '6e1fa36a-f09d-4993-afc2-b4d3ade21307',
            },
            {
                display_name: 'Process',
                task_definition: 'ba671da1399b32107f44f866ad47bf5b',
                source_table_name: wfa.inlineScript("return 'x_snc_forecast_v_0_variance_task';"),
                source_record_id: wfa.inlineScript('return fd_data.trigger.current.sys_id.toString();'),
                attachment_ids:
                    '{"version":"1.0","complexObject":{"name$":"FD1085af9b7b7021101564792e359341da","$COCollectionField":[]},"complexObjectSchema":{"FlowDesigner:FD1085af9b7b7021101564792e359341da":{"$COCollectionField":["String"],"$COCollectionField.$field_facets":{"SimpleMapFacet":"{\\"up-shift-collection-level\\":\\"true\\"}"}},"FlowDesigner:FD1085af9b7b7021101564792e359341da.$type_facets":{"SimpleMapFacet":"{\\"choiceOption\\":\\"\\",\\"default_value\\":\\"\\",\\"label\\":\\"Attachment IDs\\",\\"mandatory\\":\\"false\\",\\"child_name\\":\\"attachment_ids_child0\\",\\"uiUniqueId\\":\\"380fa3ae-1a0e-4ede-85b8-1bcf76d81ab3\\",\\"uiTypeLabel\\":\\"Array.String\\",\\"co_type_name\\":\\"FD1085af9b7b7021101564792e359341da\\",\\"child_label\\":\\"Attachment IDs_child0\\",\\"child_type_label\\":\\"String\\",\\"element_mapping_provider\\":\\"com.glide.flow_design.action.data.FlowDesignVariableMapper\\",\\"read_only\\":\\"false\\",\\"hint\\":\\"\\",\\"uiType\\":\\"array.string\\",\\"child_type\\":\\"string\\",\\"order\\":\\"5\\",\\"max_length\\":\\"65000\\",\\"child_uiUniqueId\\":\\"992cc8ae-6491-4fc4-8c03-d7bfa2784217\\"}"}},"serializationFormat":"JSON"}',
            }
        )
        wfa.action(
            '1ca82b5feb702110f2549bf12a522896',
            {
                $id: Now.ID['b3acf999e15772107f447756abe0cbea'],
                uuid: '62bbfafa-512d-49be-b197-e341f1b0c8cb',
            },
            {
                task_id: wfa.dataPill(actionInstance_1.task_id, 'string'),
            }
        )
    }
)

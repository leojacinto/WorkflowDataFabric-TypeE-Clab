import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['95f7d014475cdfd0037d0fadf26d4357'],
    table: 'sn_erp_integration_model_operation',
    data: {
        crud_type: 'b37e56a74c13211005e8897a19f8ae0c',
        model: 'c9f7d014475cdfd0037d0fadf26d434c',
        name: 'SAP Cost Center Lab - Read',
        repeat: 'false',
        require_queryable: 'true',
        roles: 'sn_erp_cp_mdm.cost_center_user,sn_erp_cp_mdm.enterprise_foundation_read',
        row_data_size: '0',
        type: 'functioncall',
    },
})

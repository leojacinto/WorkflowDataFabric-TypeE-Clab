import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['09d0bb943b5a365062f31831a3e45a45'],
    table: 'sys_openapi_operation',
    data: {
        complex_object_ids: '8dd0bb943b5a365062f31831a3e45a3d,49d0bb943b5a365062f31831a3e45a42',
        deprecated: 'false',
        http_method: 'get',
        name: 'Get Expense Events',
        openapi: '74d033943b5a365062f31831a3e45a0a',
        path: '/api/expense-events',
        serialized_operation:
            '{"fName":"Get Expense Events","fOperationId":"getExpenseEvents","fDescription":"Retrieves a list of expense transaction events","fPath":"/api/expense-events","fHttpMethod":"GET","fDeprecated":false,"fResponses":[{"fStatusCode":"200","fDescription":"Successful response containing expense events","fContents":[{"fMediaType":"application/json","fSchema":{"fName":"output4699933875","fExclusiveMaximum":false,"fExclusiveMinimum":false,"fUniqueItems":false,"fRequired":[],"fEnum":[],"fType":"array","fProperties":[{"fName":"output4699933875","fReferencedName":"#/components/schemas/ExpenseEvent","fExclusiveMaximum":false,"fExclusiveMinimum":false,"fUniqueItems":false,"fRequired":[],"fEnum":[],"fProperties":[],"fOneOf":[],"fNullable":false,"fReadOnly":false,"fWriteOnly":false,"fDeprecated":false,"fGlideType":"object"}],"fOneOf":[],"fNullable":false,"fReadOnly":false,"fWriteOnly":false,"fDeprecated":false,"fGlideType":"object"}}],"fHeaders":[{"fName":"Content-Type","fRequired":false,"fDeprecated":false,"fAllowEmptyValue":false,"fAllowReserved":false,"fParameterType":"header","fExplode":false,"fStyle":"simple","fContents":[{"fSchema":{"fName":"Content-Type7846588426","fExclusiveMaximum":false,"fExclusiveMinimum":false,"fUniqueItems":false,"fRequired":[],"fEnum":[],"fType":"string","fProperties":[],"fOneOf":[],"fNullable":false,"fReadOnly":false,"fWriteOnly":false,"fDeprecated":false,"fGlideType":"string"}}]}]}],"fParameters":[],"fTags":[]}',
    },
})

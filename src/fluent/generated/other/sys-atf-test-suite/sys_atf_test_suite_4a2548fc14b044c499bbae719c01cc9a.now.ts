import { TestSuite } from '@servicenow/sdk/core'

TestSuite({
    $id: Now.ID['4a2548fc14b044c499bbae719c01cc9a'],
    name: 'Forecast Variance Lab Verification',
    description:
        'Read-only installed baseline and six lab-chapter verifications. Logs every subcheck actual before aggregate assertions; continues across failed tests. The baseline intentionally requires no Forecast Variance agent, while Integration Hub requires one after completing that chapter.',
    tests: [
        '97ac03255e4f45719a1ec61c00671478',
        'a1d87fb317794280baa10a36b06f81a6',
        'e80162b41ac24e81a3df92a512e53c9f',
        '7f1c155ce14c42cd8d1f4a27d727f59e',
        '10597b81853440f98ec0037e2da828e0',
        '617239ee44864e1e85917535ca0080b3',
        'b28deac2139d461a83415ab6957b6483',
    ],
})

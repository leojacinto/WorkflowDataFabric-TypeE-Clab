import { TestSuite } from '@servicenow/sdk/core'

TestSuite({
    $id: Now.ID['0cccbe461c2409d4b4c38761b27148f2'],
    name: 'Forecast Variance Lab Verification (clab)',
    description: 'Clab variant: baseline without the search profiles and the active-flow check, and no XCC test (XCC, Kafka and Lens are not run on clab).',
    tests: [
        '87b0513b9451f1b09cb038c99a0e72f8',
        'a1d87fb317794280baa10a36b06f81a6',
        'e80162b41ac24e81a3df92a512e53c9f',
        '7f1c155ce14c42cd8d1f4a27d727f59e',
        '10597b81853440f98ec0037e2da828e0',
        '617239ee44864e1e85917535ca0080b3',
    ],
})

import { MutationTestType } from '@/model/mutation-test-type.ts'

export interface MutationInformation {
    gene: string
    testType: MutationTestType
    result: 'positive' | 'negative'
}

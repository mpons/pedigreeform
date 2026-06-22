export type CanRiskPathologyTypes = 'er' | 'pr' | 'her2' | 'ck14' | 'ck56'

export interface PathologyInformation {
    type: CanRiskPathologyTypes
    result: 'positive' | 'negative'
}

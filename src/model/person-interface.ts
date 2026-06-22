import { KnownMutationsInformation } from '@/model/known-mutations-information.ts'
import { KnownPathologiesInformation } from '@/model/known-pathologies-information.ts'

export interface PersonInterface {
    id: string
    name?: string
    routeName?: string
    mother?: string // Ids
    father?: string // Ids
    partners: string[] // Ids
    children: string[] // Ids
    allDirectRelatives: string[] // Ids, convenience property to generate breadcrumbs
    isMe: boolean
    gender: 'F' | 'M' | 'U'
    birthYear?: number
    deathYear?: number
    birthdayTimestamp?: number
    identicalTwinGroupNumber?: number // Convenience property for CanRisk export
    identicalTwins?: string[] // Ids
    isDead: boolean
    isStillBorn?: boolean
    isAborted?: boolean
    height?: number
    weight?: number
    ageFirstMenstruation?: number
    ageFirstBreastCancer?: number
    ageDcisBreastCancer?: number
    ageSecondBreastCancer?: number
    ageOvarianCancer?: number
    ageProstateCancer?: number
    agePancreaticCancer?: number
    otherCancerName?: string
    ageOtherCancer?: string
    isAshkenazi?: boolean
    mutations?: KnownMutationsInformation
    pathologies?: KnownPathologiesInformation
    notes?: string
    isUiSelected?: boolean
    uiOffsetX?: number
}

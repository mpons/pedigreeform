import { TreeState } from '@/features/tree/tree-slice.ts'
import { PersonInterface } from '@/model/person-interface.ts'
import { t } from 'i18next'
import { consolidateRelationshipsInImportedState } from '@/utils/state-import-utils.ts'
import { MutationInformation } from '@/model/mutation-information.ts'
import {
    CanRiskPathologyTypes,
    PathologyInformation,
} from '@/model/pathology-information.ts'

// See: https://canrisk.atlassian.net/wiki/spaces/FAQS/pages/1950875649/CanRisk+Pedigree+Data+v2+File+Format+Specification
export const MENARCHE_HEADER: string = '##Menarche' // Age at menarche: NA=unspecified, integer=age at menarche

export const PARITY_HEADER = '##Parity' // Parity: NA=unspecified, integer=number of children

export const FIRST_LIVE_BIRTH_HEADER = '##First_live_birth' // Age at first live birth: NA=unspecified, integer=age at first live birth

export const HEIGHT_HEADER = '##Height' // Height in cm: NA=unspecified, real number=height in cm

export const BMI_HEADER = '##BMI' // Body mass index: A=unspecified, real number=body mass index

export const COLUMN_HEADER =
    '##FamID\tName\tTarget\tIndivID\tFathID\tMothID\tSex\tMZtwin\tDead\tAge\tYob\tBC1\tBC2\tOC\tPRO\tPAN\tAshkn\tBRCA1\tBRCA2\tPALB2\tATM\tCHEK2\tBARD1\tRAD51D\tRAD51C\tBRIP1\tER:PR:HER2:CK14:CK56'

type GeneTestNameType =
    | 'BRCA1'
    | 'BRCA2'
    | 'PALB2'
    | 'ATM'
    | 'CHEK2'
    | 'BARD1'
    | 'RAD51D'
    | 'RAD51C'
    | 'BRIP1'

const columnGeneMap: Record<number, GeneTestNameType> = {
    17: 'BRCA1',
    18: 'BRCA2',
    19: 'PALB2',
    20: 'ATM',
    21: 'CHEK2',
    22: 'BARD1',
    23: 'RAD51D',
    24: 'RAD51C',
    25: 'BRIP1',
}

const pathologiesMap: Record<number, CanRiskPathologyTypes> = {
    0: 'er',
    1: 'pr',
    2: 'her2',
    3: 'ck14',
    4: 'ck56',
}

function getMutationInformation(
    id: number,
    columnValues: string[]
): MutationInformation | undefined {
    if (id < 17 || id > 25) {
        return undefined
    }

    if (columnValues[id] === '0') {
        return undefined
    }

    const geneInfo = columnValues[id]
    const result = geneInfo.split(':')[1]
    const type = geneInfo.split(':')[0]
    if (type === '0' && result === '0') {
        return undefined
    }

    return {
        result: result === 'P' ? 'positive' : 'negative',
        gene: columnGeneMap[id],
        testType: type,
    } as MutationInformation
}

export function computeBmi(
    height?: number,
    weight?: number
): number | undefined {
    if (!height || !weight) {
        return undefined
    }

    const value = weight / Math.pow(height / 100, 2)

    return Math.round(value * 100) / 100
}

function getPathologyInformation(
    pathologyValues: string
): PathologyInformation[] {
    const values = pathologyValues.split(':')

    return values
        .map((value, index) => {
            if (value === '0') {
                return undefined
            }
            return {
                type: pathologiesMap[index],
                result: value === 'P' ? 'positive' : 'negative',
            } as PathologyInformation
        })
        .filter((info) => !!info)
}

function getPersonFromCanRiskLine(line: string): PersonInterface {
    const values = line.split('\t')
    const person = {} as PersonInterface

    // Values[0]: FamID
    person.name = values[1]
    person.isMe = values[2] === '1'
    person.id = values[3]
    person.father = values[4] === '0' ? undefined : values[4]
    person.mother = values[5] === '0' ? undefined : values[5]
    person.gender = values[6] as 'F' | 'M' | 'U'
    // Values[7]: MZTwin
    person.isDead = values[8] === '1'
    // Values[9]: Age
    if (values[10] !== '0') {
        person.birthYear = Number(values[10])
    }

    if (person.isDead && person.birthYear) {
        person.deathYear = person.birthYear + Number(values[9])
    }

    if (values[11] !== '0') {
        person.ageFirstBreastCancer = Number(values[11])
    }

    if (values[12] !== '0') {
        person.ageSecondBreastCancer = Number(values[12])
    }

    if (values[13] !== '0') {
        person.ageOvarianCancer = Number(values[13])
    }

    if (values[14] !== '0') {
        person.ageProstateCancer = Number(values[14])
    }

    if (values[15] !== '0') {
        person.agePancreaticCancer = Number(values[15])
    }

    person.isAshkenazi = values[16] === '1'
    person.children = []
    person.partners = []
    const knownMutations = [17, 18, 19, 20, 21, 22, 23, 24, 25]
        .map((columnId) => getMutationInformation(columnId, values))
        .filter((info) => !!info)

    person.mutations = {
        mutations: knownMutations,
    }

    person.pathologies = {
        pathologies: getPathologyInformation(values[26]),
    }

    return person
}

function getFamilyIdFromCanRiskLine(line: string): string {
    return line.split('\t')[0]
}

function getTreeStateFromCanRiskData(canRiskData: string): TreeState {
    const result = {} as TreeState
    result.personCount = 0
    const tempMe = {} as PersonInterface
    const canRiskLines = canRiskData.split('\n')

    canRiskLines
        .filter((line: string) => line.length > 0)
        .forEach((line: string) => {
            if (line.indexOf(MENARCHE_HEADER) === 0) {
                const value = line.split('=')[1].trim()
                tempMe.ageFirstMenstruation = Number(value)
                return
            }

            if (line.indexOf(HEIGHT_HEADER) === 0) {
                const value = line.split('=')[1].trim()
                tempMe.height = Number(value)
                return
            }

            if (line.indexOf(COLUMN_HEADER) === 0) {
                // Ignore column header
                return
            }

            if (line.indexOf('##') === -1) {
                // Person info line
                const person = getPersonFromCanRiskLine(line)
                if (person.isMe) {
                    person.ageFirstMenstruation = tempMe.ageFirstMenstruation
                    person.height = tempMe.height
                    person.routeName = t('me')
                    result.meId = person.id
                    result.familyId = getFamilyIdFromCanRiskLine(line)
                    result.currentPersonId = person.id
                    result.navStack = [person]
                }
                result.personCount++
                result.members = {
                    ...result.members,
                    [person.id]: person,
                }
            }
        })

    return result
}

export function buildStateFromCanRiskData(canRiskData: string): TreeState {
    let state = getTreeStateFromCanRiskData(canRiskData)
    state = consolidateRelationshipsInImportedState(state)

    return state
}

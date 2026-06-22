import { TreeState } from '@/features/tree/tree-slice.ts'
import { PersonInterface } from '@/model/person-interface.ts'
import { t } from 'i18next'
import { consolidateRelationshipsInImportedState } from '@/utils/state-import-utils.ts'

export const BOADICEA_HEADER = 'BOADICEA import pedigree file format 4.0'

export const COLUMN_HEADER =
    'FamID\tName\tTarget\tIndivID\tFathID\tMothID\tSex\tMZtwin\tDead\tAge\tYob\t1stBrCa\t2ndBrCa\tOvCa\tProCa\tPanCa\tAshkn\tBRCA1t\tBRCA1r\tBRCA2t\tBRCA2r\tPALB2t\tPALB2r\tATMt\tATMr\tCHEK2t\tCHEK2r\tER\tPR\tHER2\tCK14\tCK56'

function getPersonFromBoadiceaLine(line: string): PersonInterface {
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
    person.mutations = {
        mutations: [],
    }
    person.pathologies = {
        pathologies: [],
    }

    return person
}

function getFamilyIdFromBoadiceaLine(line: string): string {
    return line.split('\t')[0]
}

function getTreeStateFromBoadiceaData(boadiceaData: string): TreeState {
    const result = {} as TreeState
    result.personCount = 0
    const boadiceaLines = boadiceaData.split('\n')

    boadiceaLines
        .filter((line: string) => line.length > 0)
        .forEach((line: string) => {
            if (line.indexOf(BOADICEA_HEADER) === 0) {
                // Ignore column header
                return
            }

            if (line.indexOf(COLUMN_HEADER) === 0) {
                // Ignore column header
                return
            }

            // Person info line
            const person = getPersonFromBoadiceaLine(line)
            if (person.isMe) {
                person.routeName = t('me')
                result.meId = person.id
                result.familyId = getFamilyIdFromBoadiceaLine(line)
                result.currentPersonId = person.id
                result.navStack = [person]
            }
            result.personCount++
            result.members = {
                ...result.members,
                [person.id]: person,
            }
        })

    return result
}

export function buildStateFromBoadiceaData(boadiceaData: string): TreeState {
    let state = getTreeStateFromBoadiceaData(boadiceaData)
    state = consolidateRelationshipsInImportedState(state)

    return state
}

import { TreeState } from '@/features/tree/tree-slice.ts'
import { PersonInterface } from '@/model/person-interface.ts'
import { t } from 'i18next'
import { consolidateRelationshipsInImportedState } from '@/utils/state-import-utils.ts'

export const BOADICEA_HEADER = 'BOADICEA import pedigree file format 4.0'

export const COLUMN_HEADER =
    'FamID\tName\tTarget\tIndivID\tFathID\tMothID\tSex\tMZtwin\tDead\tAge\tYob\t1stBrCa\t2ndBrCa\tOvCa\tProCa\tPanCa\tAshkn\tBRCA1t\tBRCA1r\tBRCA2t\tBRCA2r\tPALB2t\tPALB2r\tATMt\tATMr\tCHEK2t\tCHEK2r\tER\tPR\tHER2\tCK14\tCK56'

// Prefix shared by the title line of every BOADICEA file version (2.0, 4.0...)
const BOADICEA_HEADER_PREFIX = 'BOADICEA import pedigree file format'
const COLUMN_HEADER_PREFIX = 'FamID\t'

type BoadiceaColumn =
    | 'famId'
    | 'name'
    | 'target'
    | 'indivId'
    | 'fathId'
    | 'mothId'
    | 'sex'
    | 'dead'
    | 'age'
    | 'yob'
    | 'firstBrCa'
    | 'secondBrCa'
    | 'ovCa'
    | 'proCa'
    | 'panCa'
    | 'ashkn'

type ColumnIndexes = Record<BoadiceaColumn, number>

// Column names used by the different file versions
const COLUMN_ALIASES: Record<BoadiceaColumn, string[]> = {
    famId: ['FamID'],
    name: ['Name'],
    target: ['Target'],
    indivId: ['IndivID'],
    fathId: ['FathID'],
    mothId: ['MothID'],
    sex: ['Sex'],
    dead: ['Dead'],
    age: ['Age'],
    yob: ['Yob'],
    firstBrCa: ['1stBrCa', '1BrCa'],
    secondBrCa: ['2ndBrCa', '2BrCa'],
    ovCa: ['OvCa'],
    proCa: ['ProCa'],
    panCa: ['PanCa'],
    ashkn: ['Ashkn'],
}

// Version 4.0 layout, used when the file has no column header line
const DEFAULT_COLUMN_INDEXES: ColumnIndexes = {
    famId: 0,
    name: 1,
    target: 2,
    indivId: 3,
    fathId: 4,
    mothId: 5,
    sex: 6,
    dead: 8,
    age: 9,
    yob: 10,
    firstBrCa: 11,
    secondBrCa: 12,
    ovCa: 13,
    proCa: 14,
    panCa: 15,
    ashkn: 16,
}

function getColumnIndexesFromHeader(headerLine: string): ColumnIndexes {
    const headers = headerLine.split('\t').map((header) => header.trim())
    const indexes = { ...DEFAULT_COLUMN_INDEXES }
    ;(Object.keys(COLUMN_ALIASES) as BoadiceaColumn[]).forEach((column) => {
        const index = headers.findIndex((header) =>
            COLUMN_ALIASES[column].includes(header)
        )
        if (index !== -1) {
            indexes[column] = index
        }
    })
    return indexes
}

function getPersonFromBoadiceaLine(
    line: string,
    columns: ColumnIndexes
): PersonInterface {
    const values = line.split('\t').map((value) => value.trim())
    const value = (column: BoadiceaColumn): string | undefined =>
        values[columns[column]]
    const isSet = (column: BoadiceaColumn): boolean => {
        const columnValue = value(column)
        return (
            columnValue !== undefined &&
            columnValue !== '' &&
            columnValue !== '0'
        )
    }
    const person = {} as PersonInterface

    person.name = value('name') ?? ''
    person.isMe = value('target') === '1'
    person.id = value('indivId')!
    person.father = isSet('fathId') ? value('fathId') : undefined
    person.mother = isSet('mothId') ? value('mothId') : undefined
    person.gender = (value('sex')?.toUpperCase() || 'U') as 'F' | 'M' | 'U'
    person.isDead = value('dead') === '1'
    if (isSet('yob')) {
        person.birthYear = Number(value('yob'))
    }

    if (person.isDead && person.birthYear) {
        person.deathYear = person.birthYear + Number(value('age'))
    }

    if (isSet('firstBrCa')) {
        person.ageFirstBreastCancer = Number(value('firstBrCa'))
    }

    if (isSet('secondBrCa')) {
        person.ageSecondBreastCancer = Number(value('secondBrCa'))
    }

    if (isSet('ovCa')) {
        person.ageOvarianCancer = Number(value('ovCa'))
    }

    if (isSet('proCa')) {
        person.ageProstateCancer = Number(value('proCa'))
    }

    if (isSet('panCa')) {
        person.agePancreaticCancer = Number(value('panCa'))
    }

    person.isAshkenazi = value('ashkn') === '1'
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

function getTreeStateFromBoadiceaData(boadiceaData: string): TreeState {
    const result = {} as TreeState
    result.personCount = 0
    result.members = {}
    let columns = DEFAULT_COLUMN_INDEXES
    const boadiceaLines = boadiceaData.split(/\r?\n/)

    boadiceaLines
        .filter((line: string) => line.trim().length > 0)
        .forEach((line: string) => {
            if (line.startsWith(BOADICEA_HEADER_PREFIX)) {
                // Ignore file header, whatever the format version
                return
            }

            if (line.startsWith(COLUMN_HEADER_PREFIX)) {
                // Column order differs between format versions
                columns = getColumnIndexesFromHeader(line)
                return
            }

            // Person info line
            const person = getPersonFromBoadiceaLine(line, columns)
            if (!person.id) {
                throw new Error(t('error_boadicea_invalid_line', { line }))
            }
            if (person.isMe) {
                person.routeName = t('me')
                result.meId = person.id
                result.familyId = line.split('\t')[columns.famId]
                result.currentPersonId = person.id
                result.navStack = [person]
            }
            result.personCount++
            result.members[person.id] = person
        })

    if (result.personCount === 0) {
        throw new Error(t('error_boadicea_empty'))
    }

    return result
}

export function buildStateFromBoadiceaData(boadiceaData: string): TreeState {
    let state = getTreeStateFromBoadiceaData(boadiceaData)
    state = consolidateRelationshipsInImportedState(state)

    return state
}

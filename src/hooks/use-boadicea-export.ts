import { PersonInterface } from '@/model/person-interface.ts'
import { t } from 'i18next'
import { ValidationError } from '@/model/validation-error.ts'
import { CanRiskPathologyTypes } from '@/model/pathology-information.ts'
import { BOADICEA_HEADER, COLUMN_HEADER } from '@/utils/boadicea-utils.ts'

// Based on values seen here: https://fenglab-r9.chpc.utah.edu/pedpro/manual.html
function buildHeaders(): string {
    let boadiceaContent = BOADICEA_HEADER

    boadiceaContent += '\n' + COLUMN_HEADER

    return boadiceaContent
}

function validateContent(
    members: Record<string, PersonInterface | undefined>
): ValidationError[] {
    return Object.values(members)
        .filter((person) => person !== undefined)
        .map((person) => {
            if (!person.birthYear) {
                const error = person.name + t('year_of_birth_missing')
                return {
                    error,
                    person,
                }
            }

            return undefined
        })
        .filter((error) => !!error)
}

function getMutationValue(
    mutationName: string,
    person: PersonInterface
): string {
    if (!person.mutations || person.mutations.mutations.length === 0) {
        return '0'
    }
    const geneMutationInfo = person.mutations.mutations.find(
        (mutationInfo) =>
            mutationInfo.gene.toLowerCase() === mutationName.toLowerCase()
    )

    if (!geneMutationInfo) {
        return '0'
    }

    return geneMutationInfo.result === 'positive' ? 'P' : 'N'
}

function getMutationTest(
    mutationName: string,
    person: PersonInterface
): string {
    if (!person.mutations || person.mutations.mutations.length === 0) {
        return '0'
    }
    const geneMutationInfo = person.mutations.mutations.find(
        (mutationInfo) =>
            mutationInfo.gene.toLowerCase() === mutationName.toLowerCase()
    )

    if (!geneMutationInfo) {
        return '0'
    }

    return geneMutationInfo.testType
}

function getPathologyValue(
    pathologyType: CanRiskPathologyTypes,
    person: PersonInterface
): string {
    if (!person.pathologies || person.pathologies.pathologies.length === 0) {
        return '0'
    }
    const pathologyInfo = person.pathologies.pathologies.find(
        (pathologyInfo) => pathologyInfo.type === pathologyType.toLowerCase()
    )

    if (!pathologyInfo) {
        return '0'
    }

    return pathologyInfo.result === 'positive' ? 'P' : 'N'
}

function buildAgeValue(person: PersonInterface): string {
    const currentYear = new Date().getFullYear()
    if (!person.isDead) {
        return person.birthYear
            ? (currentYear - person.birthYear).toString()
            : '0'
    }

    return person.deathYear !== undefined && person.birthYear !== undefined
        ? (person.deathYear - person.birthYear).toString()
        : '0'
}

function formatName(name?: string): string {
    return name?.replace(/\s/g, '_') || 'Unknown'
}

function isPersonConnected(
    person: PersonInterface,
    allFathers: string[],
    allMothers: string[]
): boolean {
    // Filter people that not connected to the tree anymore
    // Meaning people who don't have parents and are not parents themselves either
    if (!!person?.father && !!person?.mother) {
        // Here person has a mother and a father
        return true
    }

    // returns true if person is a father or a mother
    return allFathers.includes(person?.id) || allMothers.includes(person?.id)
}

function buildContent(
    members: Record<string, PersonInterface | undefined>,
    familyId: string
): string {
    const allPersons = Object.values(members).filter(
        (person) => person !== undefined
    )
    const allFathers = allPersons
        .map((person) => person?.father)
        .filter((father) => father !== undefined)
    const allMothers = allPersons
        .map((person) => person?.mother)
        .filter((mother) => mother !== undefined)

    // There is no documentation to be found online
    // The only "reference" I could find regarding what kind of values are expected were here: https://fenglab.chpc.utah.edu/cool2/manual.html
    // and here https://fenglab-r9.chpc.utah.edu/pedpro/manual.html
    return allPersons
        .filter((person) => isPersonConnected(person, allFathers, allMothers))
        .filter((person) => person.gender.toUpperCase() !== 'U')
        .map((person) => {
            return [
                familyId,
                formatName(person.name),
                person.isMe ? '1' : '0',
                person.id,
                person.father || '0',
                person.mother || '0',
                person.gender,
                person.identicalTwinGroupNumber || '0',
                person.isDead ? '1' : '0',
                buildAgeValue(person),
                person.birthYear ? person.birthYear : '0',
                person.ageFirstBreastCancer ? person.ageFirstBreastCancer : '0',
                person.ageSecondBreastCancer
                    ? person.ageSecondBreastCancer
                    : '0',
                person.ageOvarianCancer ? person.ageOvarianCancer : '0',
                person.ageProstateCancer ? person.ageProstateCancer : '0',
                person.agePancreaticCancer ? person.agePancreaticCancer : '0',
                person.isAshkenazi ? '1' : '0',
                getMutationTest('BRCA1', person),
                getMutationValue('BRCA1', person),
                getMutationTest('BRCA2', person),
                getMutationValue('BRCA2', person),
                getMutationTest('PALB2', person),
                getMutationValue('PALB2', person),
                getMutationTest('ATM', person),
                getMutationValue('ATM', person),
                getMutationTest('CHEK2', person),
                getMutationValue('CHEK2', person),
                `${getPathologyValue('er', person)}\t${getPathologyValue('pr', person)}\t${getPathologyValue('her2', person)}\t${getPathologyValue('ck14', person)}\t${getPathologyValue('ck56', person)}`, // ER:PR:HER2:CK14:CK56
            ].join('\t')
        })
        .join('\n')
}

export function useBoadiceaExport(
    members: Record<string, PersonInterface | undefined>,
    familyId: string = 'FAM1'
): (useValidation?: boolean) => string {
    return (useValidation: boolean = false) => {
        const me = Object.values(members).find((person) => person?.isMe)
        if (!me) {
            throw t('me_not_defined')
        }

        if (useValidation) {
            const errors = validateContent(members)
            if (errors.length) {
                throw errors[0]
            }
        }

        let boadiceaContent = buildHeaders()
        boadiceaContent += '\n'
        boadiceaContent += buildContent(members, familyId)

        return boadiceaContent
    }
}

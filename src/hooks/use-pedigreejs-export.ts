import { PersonInterface } from '@/model/person-interface.ts'
import {
    PedigreeDatasetNode,
    PedigreeGeneTestsResults,
    PedigreePathologies,
} from 'PedigreeJsTypes'
import { CanRiskPathologyTypes } from '@/model/pathology-information.ts'
import { removeUndefinedProperties } from '@/utils/object-utils'

const pathologiesMap: Record<CanRiskPathologyTypes, PedigreePathologies> = {
    er: 'er_bc_pathology',
    pr: 'pr_bc_pathology',
    her2: 'her2_bc_pathology',
    ck14: 'ck14_bc_pathology',
    ck56: 'ck56_bc_pathology',
}

function getMutationValue(
    mutationName: string,
    person: PersonInterface
): PedigreeGeneTestsResults | undefined {
    if (!person.mutations || person.mutations.mutations.length === 0) {
        return
    }
    const geneMutationInfo = person.mutations.mutations.find(
        (mutationInfo) =>
            mutationInfo.gene.toLowerCase() === mutationName.toLowerCase()
    )

    if (!geneMutationInfo) {
        return
    }

    return {
        type: geneMutationInfo.testType,
        result: geneMutationInfo.result === 'positive' ? 'P' : 'N',
    }
}

function buildAgeValue(person: PersonInterface): number | undefined {
    const currentYear = new Date().getFullYear()
    if (!person.isDead) {
        return person.birthYear ? currentYear - person.birthYear : undefined
    }

    return person.deathYear !== undefined && person.birthYear !== undefined
        ? person.deathYear - person.birthYear
        : undefined
}

function buildContent(
    members: Record<string, PersonInterface | undefined>,
    familyId: string
): PedigreeDatasetNode[] {
    // See https://canrisk.atlassian.net/wiki/spaces/FAQS/pages/1950875649/CanRisk+Pedigree+Data+v2+File+Format+Specification
    return Object.values(members)
        .filter((person) => !!person)
        .filter((person) => (person.gender ?? 'U').toUpperCase() !== 'U')
        .map((person) => {
            const datasetNode = {
                famid: familyId,
                display_name: person.name,
                proband: person.isMe,
                name: person.id,
                sex: person.gender,
                status: person.isDead ? '1' : '0',
                deathYear: person?.deathYear,
                age: buildAgeValue(person),
                yob: person.birthYear,
                height: person?.height,
                weight: person?.weight,
                menarche: person?.ageFirstMenstruation,
                mztwin: person?.identicalTwinGroupNumber?.toString(),
                father: person?.father,
                mother: person?.mother,
                ashkenazi: !!person.isAshkenazi,
                breast_cancer_diagnosis_age: !person.ageFirstBreastCancer
                    ? undefined
                    : person.ageFirstBreastCancer,
                dcis_cancer_diagnosis_age: !person?.ageDcisBreastCancer
                    ? undefined
                    : person.ageDcisBreastCancer,
                breast_cancer2_diagnosis_age: !person.ageSecondBreastCancer
                    ? undefined
                    : person.ageSecondBreastCancer,
                ovarian_cancer_diagnosis_age: !person.ageOvarianCancer
                    ? undefined
                    : person.ageOvarianCancer,
                prostate_cancer_diagnosis_age: !person.ageProstateCancer
                    ? undefined
                    : person.ageProstateCancer,
                pancreatic_cancer_diagnosis_age: !person.agePancreaticCancer
                    ? undefined
                    : person.agePancreaticCancer,
                other_cancer_diagnosis_age:
                    person.ageOtherCancer !== undefined &&
                    person?.otherCancerName !== ''
                        ? person.ageOtherCancer
                        : undefined,
                other_cancer_name:
                    person?.otherCancerName && person?.otherCancerName !== ''
                        ? person.otherCancerName
                        : undefined,
                brca1_gene_test: getMutationValue('BRCA1', person),
                brca2_gene_test: getMutationValue('BRCA2', person),
                palb2_gene_test: getMutationValue('PALB2', person),
                atm_gene_test: getMutationValue('ATM', person),
                chek2_gene_test: getMutationValue('CHEK2', person),
                bard1_gene_test: getMutationValue('BARD1', person),
                rad51d_gene_test: getMutationValue('RAD51D', person),
                rad51c_gene_test: getMutationValue('RAD51C', person),
                brip1_gene_test: getMutationValue('BRIP1', person),
                notes: person?.notes,
                isUiSelected: person?.isUiSelected,
                uiOffsetX: person?.uiOffsetX,
            } as PedigreeDatasetNode

            if (person?.pathologies) {
                person.pathologies.pathologies.forEach((pathology) => {
                    datasetNode[pathologiesMap[pathology.type]] =
                        pathology.result === 'positive' ? 'P' : 'N'
                })
            }

            return removeUndefinedProperties(datasetNode)
        })
}

export function usePedigreeJsExport(
    members: Record<string, PersonInterface | undefined>,
    familyId: string = 'FAM1'
): () => PedigreeDatasetNode[] {
    return () => {
        const nodes = buildContent(members, familyId)
        console.log('build content', nodes)
        return nodes
    }
}

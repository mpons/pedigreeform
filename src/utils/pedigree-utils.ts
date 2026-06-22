import { TreeState } from '@/features/tree/tree-slice.ts'
import {
    PedigreeDatasetNode,
    PedigreeGeneTestsResults,
    PedigreePathologies,
} from 'PedigreeJsTypes'
import { PersonInterface } from '@/model/person-interface.ts'
import { MutationInformation } from '@/model/mutation-information.ts'
import { consolidateRelationshipsInImportedState } from '@/utils/state-import-utils.ts'
import {
    CanRiskPathologyTypes,
    PathologyInformation,
} from '@/model/pathology-information.ts'

type geneTestNameType =
    | 'brca1_gene_test'
    | 'brca2_gene_test'
    | 'palb2_gene_test'
    | 'atm_gene_test'
    | 'chek2_gene_test'
    | 'bard1_gene_test'
    | 'rad51d_gene_test'
    | 'rad51c_gene_test'
    | 'brip1_gene_test'

const geneTestNames: geneTestNameType[] = [
    'brca1_gene_test',
    'brca2_gene_test',
    'palb2_gene_test',
    'atm_gene_test',
    'chek2_gene_test',
    'bard1_gene_test',
    'rad51d_gene_test',
    'rad51c_gene_test',
    'brip1_gene_test',
]
const pathologiesList: PedigreePathologies[] = [
    'ck14_bc_pathology',
    'er_bc_pathology',
    'ck56_bc_pathology',
    'pr_bc_pathology',
    'her2_bc_pathology',
]
const pathologiesMap: Record<PedigreePathologies, CanRiskPathologyTypes> = {
    er_bc_pathology: 'er',
    pr_bc_pathology: 'pr',
    her2_bc_pathology: 'her2',
    ck14_bc_pathology: 'ck14',
    ck56_bc_pathology: 'ck56',
}

function getMutationInformation(
    geneTestName: geneTestNameType,
    node: PedigreeDatasetNode
): MutationInformation | undefined {
    if (node[geneTestName] === undefined) {
        return
    }

    const gene = geneTestName.split('_')[0]
    return {
        result:
            (node[geneTestName] as PedigreeGeneTestsResults).result === 'P'
                ? 'positive'
                : 'negative',
        gene: gene,
        testType: (node[geneTestName] as PedigreeGeneTestsResults).type,
    } as MutationInformation
}

function getPathologyInformation(
    pathologyType: PedigreePathologies,
    node: PedigreeDatasetNode
): PathologyInformation | undefined {
    if (node[pathologyType] === undefined) {
        return
    }

    return {
        type: pathologiesMap[pathologyType],
        result: node[pathologyType] === 'P' ? 'positive' : 'negative',
    } as PathologyInformation
}

function buildPersonFromNode(node: PedigreeDatasetNode): PersonInterface {
    const person = {
        id: node.name,
        name: node.display_name || node.name,
        isMe: !!node.proband,
        gender: node.sex,
        isDead: node.status === '1',
        deathYear: node.deathYear,
        birthYear: node.yob,
        height: node.height,
        weight: node.weight,
        ageFirstMenstruation: node.menarche,
        identicalTwinGroupNumber: !node.mztwin
            ? undefined
            : parseInt(node.mztwin),
        father: node.father,
        mother: node.mother,
        partners: [],
        children: [],
        allDirectRelatives: [],
        isAshkenazi: node.ashkenazi,
        ageFirstBreastCancer: node.breast_cancer_diagnosis_age,
        ageDcisBreastCancer: node.dcis_cancer_diagnosis_age,
        ageSecondBreastCancer: node.breast_cancer2_diagnosis_age,
        ageOvarianCancer: node.ovarian_cancer_diagnosis_age,
        ageProstateCancer: node.prostate_cancer_diagnosis_age,
        agePancreaticCancer: node.pancreatic_cancer_diagnosis_age,
        ageOtherCancer: node.other_cancer_diagnosis_age,
        otherCancerName: node.other_cancer_name,
        notes: node.notes,
    } as PersonInterface

    if (node.noparents === true) {
        person.father = undefined
        person.mother = undefined
    }

    const knownMutations: MutationInformation[] = geneTestNames
        .map((gene) => getMutationInformation(gene, node))
        .filter((info) => !!info)

    person.mutations = {
        mutations: knownMutations,
    }

    const knownPathologies: PathologyInformation[] = pathologiesList
        .map((pathology) => getPathologyInformation(pathology, node))
        .filter((info) => !!info)

    person.pathologies = {
        pathologies: knownPathologies,
    }

    return person
}

function getTreeStateFromPedigreeData(
    pedigreeData: PedigreeDatasetNode[]
): TreeState {
    const result = {
        familyId: pedigreeData[0].famid,
        members: {},
    } as TreeState
    const persons = pedigreeData.map((node) => {
        return buildPersonFromNode(node)
    })
    result.personCount = persons.length
    persons.forEach((person) => {
        result.members[person.id] = person
        if (person.isMe) {
            result.meId = person.id
            result.currentPersonId = person.id
            result.navStack = [person]
        }
    })
    return result
}

export function buildStateFromPedigreeData(
    pedigreeData: PedigreeDatasetNode[]
): TreeState {
    let state = getTreeStateFromPedigreeData(pedigreeData)
    state = consolidateRelationshipsInImportedState(state)
    return state
}

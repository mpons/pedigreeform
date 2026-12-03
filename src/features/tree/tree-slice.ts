import { createSelector, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { PersonInterface } from '@/model/person-interface.ts'
import { z } from 'zod'
import { t } from 'i18next'
import { cancerInformationFormSchema } from '@/components/CancerDataForm.tsx'
import { RootState } from '@/store/store.ts'
import { buildStateFromCanRiskData } from '@/utils/can-risk-utils.ts'
import { KnownMutationsInformation } from '@/model/known-mutations-information.ts'
import { buildStateFromPedigreeData } from '@/utils/pedigree-utils.ts'
import { PedigreeDatasetNode } from 'PedigreeJsTypes'
import { KnownPathologiesInformation } from '@/model/known-pathologies-information.ts'
import { savePersonalInformationReducer } from '@/features/tree/reducers/save-personal-information-reducer.ts'
import { ValidationError, toValidationError } from '@/model/validation-error.ts'
import { deleteCurrentPersonReducer } from '@/features/tree/reducers/delete-person-reducer.ts'
import { isAuntOrUncle } from '@/utils/family-utils.ts'
import { buildStateFromBoadiceaData } from '@/utils/boadicea-utils'

const FAMILY_DESCENDANT_SEPARATOR = ` ${t('of')} `
const FAMILY_PAIRING_SEPARATOR = ` ${t('of')} `
const FAMILY_SIBLING_SEPARATOR = ` ${t('of')} `

export interface TreeState {
    familyId?: string
    meId: string
    currentPersonId: string
    personCount: number
    members: Record<string, PersonInterface | undefined>
    error?: string
    errorLevel?: 'warning' | 'error'
    errorPerson?: PersonInterface
    navStack: PersonInterface[]
}

const meId = 'P1'
const myFather = {
    id: 'P2',
    name: t('my_father'),
    children: [meId],
    partners: [],
    isMe: false,
    gender: 'M',
    isDead: false,
    allDirectRelatives: [meId],
} as PersonInterface

const myMother = {
    id: 'P3',
    name: t('my_mother'),
    children: [meId],
    partners: [myFather.id],
    isMe: false,
    gender: 'F',
    isDead: false,
    allDirectRelatives: [meId],
} as PersonInterface

myFather.partners.push(myMother.id)

const me = {
    id: meId,
    isMe: true,
    name: t('me'),
    routeName: t('me'),
    gender: 'F',
    father: myFather.id,
    mother: myMother.id,
    partners: [],
    children: [],
    isDead: false,
    allDirectRelatives: [myFather.id, myMother.id],
    isUiSelected: true,
} as PersonInterface

const members: Record<string, PersonInterface> = {}
members[me.id] = me
members[myFather.id] = myFather
members[myMother.id] = myMother

const initialState: TreeState = {
    meId: me.id,
    members: members,
    currentPersonId: me.id,
    personCount: 3,
    navStack: [me],
}

export const treeSlice = createSlice({
    name: 'tree',
    initialState,
    reducers: {
        personSelected: (state, action: PayloadAction<string>) => {
            const currentPerson = state.members[action.payload]
            if (!currentPerson) {
                return
            }

            state.currentPersonId = action.payload
            const alreadySelectedPerson = Object.values(state.members).find(
                (person) => !!person?.isUiSelected
            )
            if (alreadySelectedPerson) {
                state.members = {
                    ...state.members,
                    [alreadySelectedPerson.id]: {
                        ...alreadySelectedPerson,
                        isUiSelected: false,
                    },
                }
            }

            state.members = {
                ...state.members,
                [state.currentPersonId]: {
                    ...currentPerson,
                    isUiSelected: true,
                },
            }
        },

        meSelected: (state) => {
            state.currentPersonId = state.meId
        },
        familyIdChanged: (state, action: PayloadAction<string>) => {
            console.log('setting family id', action.payload)
            state.familyId = action.payload
        },

        addParents: (state) => {
            const currentPerson = state.members[state.currentPersonId]
            if (!currentPerson) {
                return
            }

            if (currentPerson.mother) {
                state.error = 'A mother exists already'
                state.errorLevel = 'error'
                return
            }

            if (currentPerson.father) {
                state.error = 'A father exists already'
                state.errorLevel = 'error'
                return
            }

            state.personCount++
            while (state.members['P' + state.personCount]) {
                state.personCount++
            }

            const father = {
                id: 'P' + state.personCount,
                name: t('father'),
                routeName:
                    t('father') +
                    FAMILY_DESCENDANT_SEPARATOR +
                    currentPerson.name,
                children: [currentPerson.id],
                partners: [],
                isMe: false,
                gender: 'M',
                isDead: false,
                allDirectRelatives: [currentPerson.id],
            } as PersonInterface

            state.personCount++
            while (state.members['P' + state.personCount]) {
                state.personCount++
            }

            const mother = {
                id: 'P' + state.personCount,
                name: t('mother'),
                routeName:
                    t('mother') +
                    FAMILY_DESCENDANT_SEPARATOR +
                    currentPerson.name,
                children: [currentPerson.id],
                partners: [father.id],
                isMe: false,
                gender: 'F',
                allDirectRelatives: [currentPerson.id, father.id],
            } as PersonInterface

            father.partners.push(mother.id)
            father.allDirectRelatives.push(mother.id)

            state.members = {
                ...state.members,
                [mother.id]: mother,
                [father.id]: father,
                [state.currentPersonId]: {
                    ...currentPerson,
                    mother: mother.id,
                    father: father.id,
                    allDirectRelatives: [
                        ...currentPerson.allDirectRelatives,
                        mother.id,
                        father.id,
                    ],
                } as PersonInterface,
            }
            state.navStack.push(father)
            state.navStack.push(mother)
        },

        addPartner: (state) => {
            const currentPerson = state.members[state.currentPersonId]
            if (!currentPerson) {
                return
            }

            if (currentPerson.gender === 'U') {
                state.error =
                    'The partner gets default gender of W since current persons gender is unknown'
                state.errorLevel = 'warning'
            }
            const partnerGender = currentPerson.gender === 'F' ? 'M' : 'F'
            const nextPartnerNumber = currentPerson.partners.length + 1

            state.personCount++
            while (state.members['P' + state.personCount]) {
                state.personCount++
            }

            const partner = {
                id: 'P' + state.personCount,
                name: 'Partner' + ' ' + nextPartnerNumber,
                routeName:
                    'Partner' +
                    ' ' +
                    nextPartnerNumber +
                    FAMILY_PAIRING_SEPARATOR +
                    currentPerson.name,
                partners: [currentPerson.id],
                birthYear: currentPerson.birthYear,
                children: [],
                isDead: false,
                isMe: false,
                gender: partnerGender,
                allDirectRelatives: [currentPerson.id],
            } as PersonInterface

            state.members = {
                ...state.members,
                [partner.id]: partner,
                [state.currentPersonId]: {
                    ...currentPerson,
                    partners: [...currentPerson.partners, partner.id],
                    allDirectRelatives: [
                        ...currentPerson.allDirectRelatives,
                        partner.id,
                    ],
                } as PersonInterface,
            }
            state.navStack.push(partner)
        },

        addSibling: (state, action: PayloadAction<'brother' | 'sister'>) => {
            const currentPerson = state.members[state.currentPersonId]
            if (!currentPerson) {
                return
            }

            const father = currentPerson.father
                ? state.members[currentPerson.father]
                : undefined
            const mother = currentPerson.mother
                ? state.members[currentPerson.mother]
                : undefined
            if (!mother || !father) {
                state.error = t('error_cannot_add_sibling_without_parents')
                state.errorLevel = 'error'
                return
            }

            const nextSiblingsNumber =
                state.members[mother.id]?.children.length || 0

            let name = action.payload === 'brother' ? t('brother') : t('sister')
            if (mother.children.includes(state.meId)) {
                name =
                    action.payload === 'brother'
                        ? t('my_brother')
                        : t('my_sister')
            }

            let prefix =
                currentPerson.id === state.meId ? '' : currentPerson.name || ''
            const nameParts = prefix.split(FAMILY_SIBLING_SEPARATOR)
            if (
                nameParts.length &&
                (nameParts[0].includes(t('brother')) ||
                    nameParts[0].includes(t('sister')))
            ) {
                nameParts.shift()
                prefix = nameParts.join(FAMILY_SIBLING_SEPARATOR)
            }
            if (prefix !== '') {
                prefix = FAMILY_SIBLING_SEPARATOR + prefix
            }

            name = name + ' ' + nextSiblingsNumber
            const routeName = name + prefix

            state.personCount++
            while (state.members['P' + state.personCount]) {
                state.personCount++
            }
            const sibling = {
                id: 'P' + state.personCount,
                name: name,
                routeName: routeName,
                children: [],
                partners: [],
                father: currentPerson.father,
                mother: currentPerson.mother,
                isMe: false,
                gender: action.payload === 'brother' ? 'M' : 'F',
                isDead: false,
                allDirectRelatives: [
                    currentPerson.id,
                    currentPerson.father,
                    currentPerson.mother,
                ],
            } as PersonInterface

            state.members = {
                ...state.members,
                [sibling.id]: sibling,
                [state.currentPersonId]: {
                    ...currentPerson,
                    allDirectRelatives: [
                        ...currentPerson.allDirectRelatives,
                        sibling.id,
                    ],
                } as PersonInterface,
            }

            if (father) {
                state.members = {
                    ...state.members,
                    [father.id]: {
                        ...father,
                        children: [...father.children, sibling.id],
                        allDirectRelatives: [
                            ...father.allDirectRelatives,
                            sibling.id,
                        ],
                    },
                }
            }

            if (mother) {
                state.members = {
                    ...state.members,
                    [mother.id]: {
                        ...mother,
                        children: [...mother.children, sibling.id],
                        allDirectRelatives: [
                            ...mother.allDirectRelatives,
                            sibling.id,
                        ],
                    },
                }
            }

            let myFather = undefined
            let myMother = undefined
            const me = state.members[state.meId]
            if (me) {
                myFather = me.father ? state.members[me.father!] : undefined

                myMother = me.father ? state.members[me.mother!] : undefined

                if (isAuntOrUncle(sibling, myFather, myMother)) {
                    sibling.name =
                        sibling.gender === 'M' ? t('uncle') : t('aunt')
                }

                state.members = {
                    ...state.members,
                    [sibling.id]: sibling,
                }
            }

            state.navStack.push(sibling)
        },

        addChild: (state, action: PayloadAction<'son' | 'daughter'>) => {
            const currentPerson = state.members[state.currentPersonId]
            if (!currentPerson) {
                return
            }

            const partner = currentPerson.partners.length
                ? state.members[currentPerson.partners[0]]
                : undefined
            if (!partner) {
                state.error = t('missing_parents')
                state.errorLevel = 'error'
                return
            }
            const father =
                currentPerson.gender === 'M' ? currentPerson.id : partner.id
            const mother =
                currentPerson.gender === 'F' ? currentPerson.id : partner.id
            const nextChildNumber = currentPerson.children.length + 1
            const name = action.payload === 'son' ? t('son') : t('daughter')

            state.personCount++
            while (state.members['P' + state.personCount]) {
                state.personCount++
            }
            const child = {
                id: 'P' + state.personCount,
                name: name + ' ' + nextChildNumber,
                routeName:
                    name +
                    ' ' +
                    nextChildNumber +
                    FAMILY_DESCENDANT_SEPARATOR +
                    currentPerson.routeName,
                children: [],
                partners: [],
                father: father,
                mother: mother,
                isMe: false,
                gender: action.payload === 'son' ? 'M' : 'F',
                isDead: false,
                allDirectRelatives: [father, mother],
            } as PersonInterface

            state.members = {
                ...state.members,
                [child.id]: child,
                [state.currentPersonId]: {
                    ...currentPerson,
                    allDirectRelatives: [
                        ...currentPerson.allDirectRelatives,
                        child.id,
                    ],
                } as PersonInterface,
            }

            if (father && state.members[father]) {
                state.members = {
                    ...state.members,
                    [father]: {
                        ...state.members[father],
                        children: [
                            ...(state.members[father]?.children || []),
                            child.id,
                        ],
                        allDirectRelatives: [
                            ...state.members[father].allDirectRelatives,
                            child.id,
                        ],
                    },
                }
            }

            if (mother && state.members[mother]) {
                state.members = {
                    ...state.members,
                    [mother]: {
                        ...state.members[mother],
                        children: [
                            ...(state.members[mother]?.children || []),
                            child.id,
                        ],
                        allDirectRelatives: [
                            ...state.members[mother].allDirectRelatives,
                            child.id,
                        ],
                    },
                }
            }

            state.navStack.push(child)
        },
        savePersonalInformation: savePersonalInformationReducer,
        saveCancerInformation: (
            state,
            action: PayloadAction<z.infer<typeof cancerInformationFormSchema>>
        ) => {
            const currentPerson = state.members[state.currentPersonId]
            if (!currentPerson) {
                return
            }
            state.members = {
                ...state.members,
                [state.currentPersonId]: {
                    ...currentPerson,
                    ageFirstBreastCancer:
                        (action.payload.ageFirstBreastCancer &&
                            Number(action.payload.ageFirstBreastCancer)) ||
                        undefined,
                    ageDcisBreastCancer:
                        (action.payload.ageDcisBreastCancer &&
                            Number(action.payload.ageDcisBreastCancer)) ||
                        undefined,
                    ageSecondBreastCancer:
                        (action.payload.ageSecondBreastCancer &&
                            Number(action.payload.ageSecondBreastCancer)) ||
                        undefined,
                    ageOvarianCancer:
                        (action.payload.ageOvarianCancer &&
                            Number(action.payload.ageOvarianCancer)) ||
                        undefined,
                    ageProstateCancer:
                        (action.payload.ageProstateCancer &&
                            Number(action.payload.ageProstateCancer)) ||
                        undefined,
                    agePancreaticCancer:
                        (action.payload.agePancreaticCancer &&
                            Number(action.payload.agePancreaticCancer)) ||
                        undefined,
                    isAshkenazi: action.payload.isAshkenazi,
                    otherCancerName: action.payload.otherCancerName,
                    ageOtherCancer: action.payload.ageOtherCancer,
                    notes: action.payload.notes,
                },
            }
        },
        saveMutationInformation: (
            state,
            action: PayloadAction<KnownMutationsInformation>
        ): void => {
            const currentPerson = state.members[state.currentPersonId]
            if (!currentPerson) {
                return
            }

            state.members = {
                ...state.members,
                [state.currentPersonId]: {
                    ...currentPerson,
                    mutations: action.payload,
                },
            }
        },
        savePathologyInformation: (
            state,
            action: PayloadAction<KnownPathologiesInformation>
        ): void => {
            const currentPerson = state.members[state.currentPersonId]
            if (!currentPerson) {
                return
            }

            state.members = {
                ...state.members,
                [state.currentPersonId]: {
                    ...currentPerson,
                    pathologies: action.payload,
                },
            }
        },
        changeFather: (state, action: PayloadAction<string>) => {
            const currentPerson = state.members[state.currentPersonId]
            if (!currentPerson) {
                return
            }
            state.members = {
                ...state.members,
                [state.currentPersonId]: {
                    ...currentPerson,
                    father: action.payload,
                },
            }
        },
        changeMother: (state, action: PayloadAction<string>) => {
            const currentPerson = state.members[state.currentPersonId]
            if (!currentPerson) {
                return
            }

            state.members = {
                ...state.members,
                [state.currentPersonId]: {
                    ...currentPerson,
                    mother: action.payload,
                },
            }
        },
        deleteCurrentPerson: deleteCurrentPersonReducer,
        errorsOccurred: {
            reducer: (state, action: PayloadAction<ValidationError>) => {
                state.error = action.payload.error
                state.errorLevel = 'error'
                state.errorPerson = action.payload.person
            },
            // Accepts anything that was thrown, not only ValidationErrors
            prepare: (error: unknown) => ({
                payload: toValidationError(error),
            }),
        },
        clearError: (state) => {
            state.error = undefined
            state.errorLevel = undefined
            state.errorPerson = undefined
        },
        reset: (state) => {
            const meId = 'P1'
            const myFather = {
                id: 'P2',
                name: 'Mein Vater',
                children: [meId],
                partners: [],
                isMe: false,
                gender: 'M',
                isDead: false,
                allDirectRelatives: [meId],
            } as PersonInterface

            const myMother = {
                id: 'P3',
                name: 'Meine Mutter',
                children: [meId],
                partners: [myFather.id],
                isMe: false,
                gender: 'F',
                isDead: false,
                allDirectRelatives: [myFather.id, meId],
            } as PersonInterface

            myFather.partners.push(myMother.id)
            myFather.allDirectRelatives.push(myMother.id)

            const me = {
                id: meId,
                isMe: true,
                name: 'Ich',
                gender: 'F',
                father: myFather.id,
                mother: myMother.id,
                partners: [],
                children: [],
                isDead: false,
                allDirectRelatives: [myFather.id, myMother.id],
            } as PersonInterface

            const members: Record<string, PersonInterface> = {}
            members[me.id] = me
            members[myFather.id] = myFather
            members[myMother.id] = myMother

            state.members = members
            state.meId = me.id
            state.personCount = 3
            state.currentPersonId = me.id
        },
        importCanRiskData: (state, action: PayloadAction<string>) => {
            const newState = buildStateFromCanRiskData(action.payload)
            state.members = newState.members
            state.meId = newState.meId
            state.personCount = newState.personCount
            state.currentPersonId = newState.meId
            state.navStack = newState.navStack
            state.error = undefined
            state.errorLevel = undefined
        },
        importBoadiceaData: (state, action: PayloadAction<string>) => {
            const newState = buildStateFromBoadiceaData(action.payload)
            state.members = newState.members
            state.meId = newState.meId
            state.personCount = newState.personCount
            state.currentPersonId = newState.meId
            state.navStack = newState.navStack
            state.error = undefined
            state.errorLevel = undefined
        },
        importPedigreeData: (
            state,
            action: PayloadAction<PedigreeDatasetNode[]>
        ) => {
            const newState = buildStateFromPedigreeData(action.payload)
            state.members = newState.members
            state.meId = newState.meId
            state.personCount = newState.personCount
            state.currentPersonId = newState.meId
            state.navStack = newState.navStack
            state.error = undefined
            state.errorLevel = undefined
        },
        defineCurrentPersonAsIndexPatient: (state) => {
            const currentPerson = state.members[state.currentPersonId]
            if (!currentPerson) {
                return
            }

            const currentIndexPatient = Object.values(state.members).find(
                (person) => !!person?.isMe
            )

            state.members = {
                ...state.members,
                [currentPerson.id]: {
                    ...currentPerson,
                    isMe: true,
                },
            }

            if (currentIndexPatient === undefined) {
                return
            }

            state.members = {
                ...state.members,
                [currentIndexPatient.id]: {
                    ...currentIndexPatient,
                    isMe: false,
                },
            }
        },
    },
})

// Action creators are generated for each case reducer function
export const {
    personSelected,
    meSelected,
    familyIdChanged,
    addParents,
    addSibling,
    addChild,
    addPartner,
    savePersonalInformation,
    saveCancerInformation,
    changeFather,
    changeMother,
    deleteCurrentPerson,
    clearError,
    reset,
    errorsOccurred,
    importCanRiskData,
    importBoadiceaData,
    importPedigreeData,
    saveMutationInformation,
    savePathologyInformation,
    defineCurrentPersonAsIndexPatient,
} = treeSlice.actions

export default treeSlice.reducer

const findShortestPathToMe = (
    personId: string,
    members: Record<string, PersonInterface | undefined>,
    visitedMemberIds: string[]
): { path: string[] | undefined; visitedMembers: string[] } => {
    if (personId === undefined) {
        return { path: undefined, visitedMembers: visitedMemberIds }
    }

    if (visitedMemberIds.includes(personId)) {
        return { path: undefined, visitedMembers: visitedMemberIds }
    }

    if (members[personId] === undefined) {
        return { path: undefined, visitedMembers: visitedMemberIds }
    }

    visitedMemberIds = [...visitedMemberIds, personId]

    if (members[personId].isMe) {
        return {
            path: [personId],
            visitedMembers: visitedMemberIds,
        }
    }

    const pathsToMe: string[][] = []
    members[personId].allDirectRelatives
        .filter((relativeId) => !visitedMemberIds.includes(relativeId))
        .forEach((relativeId) => {
            const { path, visitedMembers } = findShortestPathToMe(
                relativeId,
                members,
                visitedMemberIds
            )
            if (path) {
                pathsToMe.push(path)
            }
            const visitedSet = new Set([...visitedMemberIds, ...visitedMembers])
            visitedMemberIds = [...visitedSet]
        })

    if (pathsToMe.length === 0) {
        return { path: undefined, visitedMembers: visitedMemberIds }
    }

    let shortestPath = pathsToMe[0]
    pathsToMe
        .filter((path) => !!path)
        .forEach((path) => {
            if (path.length < shortestPath.length) {
                shortestPath = path
            }
        })

    return {
        path: [...shortestPath, personId],
        visitedMembers: visitedMemberIds,
    }
}

export const selectSateFamilyId = (state: RootState): string | undefined =>
    state.tree.familyId

// Fields that carry no information entered by the user: the names of the
// default members, their relationships and UI state.
const DEFAULT_TREE_IGNORED_FIELDS: (keyof PersonInterface)[] = [
    'id',
    'name',
    'routeName',
    'isMe',
    'mother',
    'father',
    'partners',
    'children',
    'allDirectRelatives',
    'gender',
    'isUiSelected',
    'uiOffsetX',
]

const isEmptyValue = (value: unknown): boolean => {
    if (value === undefined || value === null || value === false) {
        return true
    }
    if (typeof value === 'string') {
        return value.trim() === ''
    }
    if (Array.isArray(value)) {
        return value.every(isEmptyValue)
    }
    if (typeof value === 'object') {
        return Object.values(value).every(isEmptyValue)
    }
    return false
}

/**
 * True while the tree is the one a new case starts with: me and my parents,
 * with nothing entered about them yet.
 */
export const selectIsDefaultTree = createSelector(
    [(state: RootState) => state.tree.members],
    (currentMembers) => {
        const persons = Object.values(currentMembers).filter(
            (person) => !!person
        )
        if (persons.length !== Object.keys(members).length) {
            return false
        }
        return persons.every((person) => {
            const defaultPerson = members[person.id]
            if (
                !defaultPerson ||
                person.isMe !== defaultPerson.isMe ||
                person.gender !== defaultPerson.gender ||
                person.mother !== defaultPerson.mother ||
                person.father !== defaultPerson.father ||
                person.children.length !== defaultPerson.children.length
            ) {
                return false
            }
            return Object.entries(person).every(
                ([key, value]) =>
                    DEFAULT_TREE_IGNORED_FIELDS.includes(
                        key as keyof PersonInterface
                    ) || isEmptyValue(value)
            )
        })
    }
)

export const selectMembers = (
    state: RootState
): Record<string, PersonInterface | undefined> => state.tree.members

export const selectNavStack = (state: RootState): PersonInterface[] =>
    state.tree.navStack

export const selectCurrentPerson = (
    state: RootState
): PersonInterface | undefined => state.tree.members[state.tree.currentPersonId]

export const selectShortestPathToMe = createSelector(
    [selectCurrentPerson, selectMembers],
    (currentPerson, members): string[] => {
        if (currentPerson === undefined) {
            return []
        }

        const { path } = findShortestPathToMe(currentPerson?.id, members, [])
        return path || []
    }
)

export const selectAllFamilyMales = createSelector([selectMembers], (members) =>
    Object.values(members)
        .filter((person) => person?.gender === 'M')
        .filter((person) => person !== undefined)
)

export const selectAllFamilyFemales = createSelector(
    [selectMembers],
    (members) =>
        Object.values(members)
            .filter((person) => person?.gender === 'F')
            .filter((person) => person !== undefined)
)

export const selectCurrentPersonIdenticalTwinsCandidates = createSelector(
    [selectMembers, selectCurrentPerson],
    (members, currentPerson) => {
        if (!currentPerson?.mother) {
            return
        }

        return members[currentPerson.mother]?.children
            .map((childId) => members[childId])
            .filter((child) => !!child)
            .filter(
                (child) =>
                    child.father === currentPerson.father &&
                    child.id !== currentPerson.id &&
                    child.gender === currentPerson.gender
            )
    }
)

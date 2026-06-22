import { personalInformationFormSchema } from '@/components/PersonDataForm.tsx'
import { TreeState } from '@/features/tree/tree-slice.ts'
import { PayloadAction } from '@reduxjs/toolkit'
import { z } from 'zod'

const swapParents = (state: TreeState, personId: string): TreeState => {
    const person = state.members[personId]
    if (!person) {
        return state
    }
    const father = person.father
    person.father = person.mother
    person.mother = father

    console.log('Swaping parent for', personId)
    state.members = {
        ...state.members,
        [personId]: {
            ...person,
        },
    }

    return state
}

const changeGenders = (
    state: TreeState,
    action: PayloadAction<z.infer<typeof personalInformationFormSchema>>
): TreeState => {
    const currentPerson = state.members[state.currentPersonId]
    if (!currentPerson) {
        return state
    }

    if (currentPerson.gender === action.payload.gender) {
        return state
    }

    const newPartnerGender = currentPerson.gender

    currentPerson.partners.forEach((partner) => {
        if (!state.members[partner]) {
            return
        }
        const children = state.members[partner]?.children || []
        children.forEach((child) => {
            state = swapParents(state, child)
        })
        state.members = {
            ...state.members,
            [partner]: {
                ...state.members[partner],
                gender: newPartnerGender,
            },
        }
    })

    state.members = {
        ...state.members,
        [state.currentPersonId]: {
            ...state.members[state.currentPersonId]!,
            gender: action.payload.gender,
        },
    }
    console.log(
        state.members[state.currentPersonId],
        state.members[state.currentPersonId]?.gender
    )
    return state
}
export const savePersonalInformationReducer = (
    state: TreeState,
    action: PayloadAction<z.infer<typeof personalInformationFormSchema>>
) => {
    const currentPerson = state.members[state.currentPersonId]
    if (!currentPerson) {
        return
    }
    state.members = {
        ...state.members,
        [currentPerson.id]: {
            ...currentPerson,
            name: action.payload.name || currentPerson.name,
            birthYear:
                Number(action.payload.birthYear) || currentPerson.birthYear,
            deathYear:
                Number(action.payload.deathYear) || currentPerson.deathYear,
            isDead: action.payload.dead,
            height:
                (action.payload.height && Number(action.payload.height)) ||
                currentPerson.height,
            weight:
                (action.payload.weight && Number(action.payload.weight)) ||
                currentPerson.weight,
            ageFirstMenstruation:
                (action.payload.ageFirstMenstruation &&
                    Number(action.payload.ageFirstMenstruation)) ||
                currentPerson.ageFirstMenstruation,
            isStillBorn:
                action.payload.dead &&
                action.payload.isStillBorn &&
                !action.payload.isAborted,
            isAborted:
                action.payload.dead &&
                !action.payload.isStillBorn &&
                action.payload.isAborted,
        },
    }

    state = changeGenders(state, action)

    const previousTwins = currentPerson.identicalTwins || []
    const newTwins = action.payload.twins || []

    // Was not a twin before and is not becoming one: nothing to do.
    if (previousTwins.length === 0 && newTwins.length === 0) {
        return
    }

    // Everyone whose twin relationship might change: the current person, the
    // members of its previous group, and the newly selected siblings.
    const affectedTwinIds = new Set<string>([
        currentPerson.id,
        ...previousTwins,
        ...newTwins,
    ])

    // A twin group needs at least two members, so if no sibling is selected
    // anymore the group is dissolved (empty resulting group).
    const newTwinsGroup =
        newTwins.length > 0
            ? new Set<string>([currentPerson.id, ...newTwins])
            : new Set<string>()

    // Determine the group number to use, before resetting. Reuse an existing
    // one if the group already had a number, otherwise allocate a fresh one.
    let currentTwinGroupNumber: number | undefined
    if (newTwinsGroup.size > 0) {
        currentTwinGroupNumber = [...affectedTwinIds]
            .map((twinId) => state.members[twinId])
            .filter((twin) => !!twin)
            .reduce<number | undefined>(
                (existing, twin) => twin.identicalTwinGroupNumber ?? existing,
                undefined
            )

        if (!currentTwinGroupNumber) {
            // Find the highest twin group number among other twin groups in the
            // family so the new group gets a unique number.
            let highestGroupNumber = 0
            const childrenWithTwinGroupNum = currentPerson.mother
                ? state.members[currentPerson.mother]?.children
                      .filter((childId) => !affectedTwinIds.has(childId)) // Ignore current group
                      .map((childId) => state.members[childId])
                      .filter((child) => !!child?.identicalTwinGroupNumber)
                : undefined
            if (
                childrenWithTwinGroupNum &&
                childrenWithTwinGroupNum.length > 0
            ) {
                highestGroupNumber = childrenWithTwinGroupNum
                    .filter((child) => !!child)
                    .reduce((childWithHighestTwinNum, child) =>
                        child.identicalTwinGroupNumber! >
                        childWithHighestTwinNum.identicalTwinGroupNumber!
                            ? child
                            : childWithHighestTwinNum
                    ).identicalTwinGroupNumber!
            }
            currentTwinGroupNumber = highestGroupNumber + 1
        }
    }

    // First, reset every affected person. This handles twin removal and group
    // dissolution (e.g. unchecking every sibling).
    affectedTwinIds.forEach((twinId) => {
        if (!state.members[twinId]) {
            return
        }
        state.members = {
            ...state.members,
            [twinId]: {
                ...state.members[twinId],
                identicalTwins: [],
                identicalTwinGroupNumber: undefined,
            },
        }
    })

    // Then assign the resulting twin group (no-op when the group was dissolved).
    newTwinsGroup.forEach((twinId) => {
        if (!state.members[twinId]) {
            return
        }
        const updatedTwins = [...newTwinsGroup].filter(
            (innerTwinId) => innerTwinId !== twinId
        )
        state.members = {
            ...state.members,
            [twinId]: {
                ...state.members[twinId],
                identicalTwins: updatedTwins,
                identicalTwinGroupNumber: currentTwinGroupNumber,
            },
        }
    })
}

import { arrayDiff } from '@/utils/array-utils.ts'
import { TreeState } from '@/features/tree/tree-slice.ts'
import { t } from 'i18next'
import { PersonInterface } from '@/model/person-interface.ts'

export const deleteCurrentPersonReducer = (state: TreeState) => {
    const currentPerson = state.members[state.currentPersonId]
    if (!currentPerson) {
        return
    }

    if (currentPerson.isMe) {
        state.error = t('error_delete_me')
        state.errorLevel = 'error'
        return
    }

    if (currentPerson.children.includes(state.meId)) {
        state.error = t('error_delete_parent_me')
        state.errorLevel = 'error'
        return
    }

    console.log('deleteCurrentPersonReducer', currentPerson.name)

    // Find partners with no other children with a different partner. We can safely delete them,
    // Otherwise we can't delete them as it would create children without mother/father
    const partnersWithNoOtherChildren = currentPerson.partners
        .map((partnerId) => state.members[partnerId])
        .filter((partner) => !!partner)
        .filter(
            (partner) =>
                arrayDiff(partner.children, currentPerson.children).length === 0
        )
        .map((partner) => partner.id)

    const personsToCleanUp = [
        currentPerson.father,
        currentPerson.mother,
        currentPerson.id,
        ...currentPerson.partners,
    ].filter((personId) => personId !== undefined)

    currentPerson.children.forEach((personId) => {
        // Remove children parents first (in case we cannot delete the child)
        if (state.members[personId]?.father) {
            state.members[personId].father = undefined
        }

        if (state.members[personId]?.mother) {
            state.members[personId].mother = undefined
        }

        deletePersonRecursively(state, state.members[personId])
    })

    partnersWithNoOtherChildren.forEach((personId) => {
        console.log('Unset', state.members[personId]?.name)
        deletePersonRecursively(state, state.members[personId])
    })

    state.members[currentPerson.id] = undefined

    personsToCleanUp
        .map((personId) => state.members[personId])
        .filter((person) => person !== undefined)
        .forEach((person) => {
            person.children = person.children.filter(
                (id) => state.members[id] !== undefined
            )
            person.partners = person.partners.filter(
                (id) => state.members[id] !== undefined
            )
            state.members = {
                ...state.members,
                [person.id]: {
                    ...person,
                },
            }
        })

    state.currentPersonId = state.meId
}

const deletePersonRecursively = (
    state: TreeState,
    person?: PersonInterface
) => {
    console.log('Try deletePerson', person?.name)
    if (!person || isMeInChildrenRecursively(state, person)) {
        return
    }
    console.log('deletePerson', person.name)

    state.members[person.id] = undefined

    // Find partners with no other children with a different partner. We can safely delete them,
    // Otherwise we can't delete them as it would create children without mother/father
    const partnersWithNoOtherChildren = person.partners
        .map((partnerId) => state.members[partnerId])
        .filter((partner) => !!partner)
        .filter(
            (partner) =>
                arrayDiff(partner.children, person.children).length === 0
        )
        .map((partner) => partner.id)

    const personsToDelete = [
        ...person.children,
        ...partnersWithNoOtherChildren,
    ].filter((personId) => personId !== state.meId) // Make sure none of them are the proband

    const personsToCleanUp = [
        person.father,
        person.mother,
        ...person.partners,
    ].filter((personId) => personId !== undefined)

    personsToDelete.forEach((personId) =>
        deletePersonRecursively(state, state.members[personId])
    )

    personsToCleanUp
        .map((personId) => state.members[personId])
        .filter((person) => person !== undefined)
        .forEach((person) => {
            person.children = person.children.filter(
                (id) => state.members[id] !== undefined
            )
            person.partners = person.partners.filter(
                (id) => state.members[id] !== undefined
            )
            state.members = {
                ...state.members,
                [person.id]: {
                    ...person,
                },
            }
        })
}

const isMeInChildrenRecursively = (
    state: TreeState,
    currentPerson: PersonInterface
): boolean => {
    if (currentPerson.isMe) {
        return true
    }

    if (
        currentPerson.children == undefined ||
        currentPerson.children.length === 0
    ) {
        return false
    }

    if (currentPerson.children.includes(state.meId)) {
        return true
    }

    for (const childId of currentPerson.children) {
        const child = state.members[childId]
        if (child && isMeInChildrenRecursively(state, child)) {
            return true
        }
    }

    return false
}

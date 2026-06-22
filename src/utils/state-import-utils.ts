import { TreeState } from '@/features/tree/tree-slice.ts'

export function consolidateRelationshipsInImportedState(
    state: TreeState
): TreeState {
    //People's fathers
    Object.values(state.members)
        .filter((person) => !!person)
        .forEach((person) => {
            if (!person.father || !state.members[person.father]) {
                return
            }

            const father = state.members[person.father]!
            if (!person.mother || state.members[person.mother] === undefined) {
                return
            }

            // Build children connexions
            const existingChildren = father.children || []
            const childrenSet = new Set([...existingChildren, person.id])

            state.members[person.father]!.children = [...childrenSet]

            // Build partners connexions
            const existingFatherPartners = father.partners || []
            const fatherPartnersSet = new Set([
                ...existingFatherPartners,
                person.mother,
            ])

            state.members[person.father]!.partners = [...fatherPartnersSet]

            // Build direct relatives information

            const grandFather = father.father
            const grandMother = father.mother
            let fatherSiblings: Set<string> = new Set([])

            if (grandMother) {
                fatherSiblings = new Set(
                    state.members[grandMother]?.children || []
                )
            }

            state.members[person.father]!.allDirectRelatives = [
                ...fatherPartnersSet,
                ...childrenSet,
                ...fatherSiblings,
            ]

            if (grandFather) {
                state.members[person.father]!.allDirectRelatives.push(
                    grandFather
                )
            }
            if (grandMother) {
                state.members[person.father]!.allDirectRelatives.push(
                    grandMother
                )
            }
        })

    // People's mothers
    Object.values(state.members)
        .filter((person) => !!person)
        .forEach((person) => {
            if (!person.mother || state.members[person.mother] === undefined) {
                return
            }
            const mother = state.members[person.mother]!

            // Build children connexions
            const existingChildren = mother.children || []
            const childrenSet = new Set([...existingChildren, person.id])

            state.members[person.mother]!.children = [...childrenSet]

            // Build partners connexions
            const existingMotherPartners = mother.partners || []
            const fatherPartnersSet = new Set([...existingMotherPartners])
            if (person.father) {
                fatherPartnersSet.add(person.father)
            }

            state.members[person.mother]!.partners = [...fatherPartnersSet]
        })

    //People's direct relatives
    Object.values(state.members)
        .filter((person) => !!person)
        .forEach((person) => {
            const existingDirectRelatives = new Set(person.allDirectRelatives)
            if (person.father) {
                existingDirectRelatives.add(person.father)
            }
            if (person.mother) {
                existingDirectRelatives.add(person.mother)
                if (
                    state.members[person.mother]?.children &&
                    state.members[person.mother]!.children.length
                ) {
                    // Adding siblings
                    state.members[person.mother]!.children.forEach((child) =>
                        existingDirectRelatives.add(child)
                    )
                }
            }
            if (person.partners) {
                person.partners.forEach((partner) =>
                    existingDirectRelatives.add(partner)
                )
            }

            person.allDirectRelatives = [...existingDirectRelatives]
        })
    return state
}

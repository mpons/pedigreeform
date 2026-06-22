import { PersonInterface } from '@/model/person-interface.ts'

export const isAuntOrUncle = (
    person: PersonInterface,
    myFather?: PersonInterface,
    myMother?: PersonInterface
): boolean => {
    const myGrandparents = [
        myFather?.father,
        myFather?.mother,
        myMother?.father,
        myMother?.mother,
    ]

    return (
        myGrandparents.includes(person.father) ||
        myGrandparents.includes(person.mother)
    )
}

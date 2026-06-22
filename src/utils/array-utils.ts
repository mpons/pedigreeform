export function arrayDiff<T>(
    array1: T[] | undefined,
    array2: T[] | undefined
): T[] {
    if (!array1) {
        return array2 || []
    }

    if (!array2) {
        return array1 || []
    }

    const allFrom1andNotIn2 = array1.filter((elt1) => !array2.includes(elt1))
    const allFrom2andNotIn1 = array2.filter((elt1) => !array1.includes(elt1))

    return [...allFrom1andNotIn2, ...allFrom2andNotIn1]
}

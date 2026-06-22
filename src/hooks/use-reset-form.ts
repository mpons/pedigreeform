import { FieldValues, Path, UseFormReturn } from 'react-hook-form'

// Credit: https://github.com/orgs/react-hook-form/discussions/7589#discussioncomment-11487790
export const useResetForm = <T extends FieldValues>(form: UseFormReturn<T>) => {
    const { getValues, setValue } = form
    const fields = Object.keys(getValues())

    return (newValues: Partial<T> = {}) =>
        fields.forEach((field) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            setValue(
                field as Path<T>,
                (newValues[field as keyof T] as any) ?? ''
            )
        })
}

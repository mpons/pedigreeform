import { cn } from '@/lib/utils'
import { useSelector } from 'react-redux'
import { selectCurrentPerson } from '@/features/tree/tree-slice.ts'
import { ComponentProps } from 'react'
import { useGenderAwareTranslations } from '@/hooks/use-gender-aware-translations.ts'
import { PathologiesDialog } from '@/components/PathologiesDialog.tsx'
import { MutationsDialog } from '@/components/MutationsDialog.tsx'
import { MutationsResults } from '@/components/MutationsResults.tsx'
import { PathologiesResults } from '@/components/PathologiesResults.tsx'
import { DoctorOnly } from '@/components/conditional/DoctorOnly.tsx'

function MutationsDataForm({ ...props }: ComponentProps<'div'>) {
    const genderAwareTranslations = useGenderAwareTranslations()
    const currentPerson = useSelector(selectCurrentPerson)

    return (
        <div
            className={cn(
                `border rounded-xl flex flex-col p-4`,
                props.className
            )}
        >
            <h2
                className={`text-xl font-bold mb-8`}
                dangerouslySetInnerHTML={{
                    __html: genderAwareTranslations(
                        'mutations_data_title',
                        currentPerson,
                        { name: currentPerson?.name }
                    ),
                }}
            ></h2>
            <div className={`flex flex-col gap-4`}>
                <MutationsResults />
                <PathologiesResults />
            </div>
            <div className={`flex flex-col sm:flex-row gap-4`}>
                <MutationsDialog />
                <DoctorOnly>
                    <PathologiesDialog />
                </DoctorOnly>
            </div>
        </div>
    )
}

export default MutationsDataForm

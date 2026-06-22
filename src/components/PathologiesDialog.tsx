import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Label } from '@/components/ui/label.tsx'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group.tsx'
import { useEffect, useState } from 'react'
import {
    savePathologyInformation,
    selectCurrentPerson,
} from '@/features/tree/tree-slice.ts'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { useGenderAwareTranslations } from '@/hooks/use-gender-aware-translations.ts'
import {
    CanRiskPathologyTypes,
    PathologyInformation,
} from '@/model/pathology-information.ts'

export function PathologiesDialog() {
    const { t } = useTranslation()
    const genderAwareTranslations = useGenderAwareTranslations()
    const dispatch = useDispatch()
    const currentPerson = useSelector(selectCurrentPerson)
    const currentPersonId = currentPerson?.id

    const availablePathologies: CanRiskPathologyTypes[] = [
        'er',
        'pr',
        'her2',
        'ck14',
        'ck56',
    ]
    const [pathologiesWithMutations, setPathologiesWithMutations] = useState<
        string[]
    >(
        currentPerson?.pathologies?.pathologies
            .filter((info) => info.result === 'positive')
            .map((info) => info.type.toLowerCase()) || []
    )
    const [pathologiesWithoutMutations, setPathologiesWithoutMutations] =
        useState<string[]>(
            currentPerson?.pathologies?.pathologies
                .filter((info) => info.result === 'negative')
                .map((info) => info.type.toLowerCase()) || []
        )

    const pathologiesWithMutationSelection = availablePathologies.map(
        (pathology) => (
            <ToggleGroupItem
                value={pathology}
                key={pathology}
                className={`data-[state=on]:bg-gray-700 data-[state=on]:text-gray-50`}
                disabled={pathologiesWithoutMutations.includes(
                    pathology.toLowerCase()
                )}
            >
                {pathology.toUpperCase()}{' '}
                {['er', 'pr', 'her2'].includes(pathology) ? '+' : ''}
            </ToggleGroupItem>
        )
    )

    const pathologiesWithoutMutationSelection = availablePathologies.map(
        (pathology) => (
            <ToggleGroupItem
                value={pathology}
                key={pathology}
                className={`data-[state=on]:bg-gray-700 data-[state=on]:text-gray-50`}
                disabled={pathologiesWithMutations.includes(
                    pathology.toLowerCase()
                )}
            >
                {pathology.toUpperCase()}{' '}
                {['er', 'pr', 'her2'].includes(pathology) ? '-' : ''}
            </ToggleGroupItem>
        )
    )

    const addPathologiesInformation = (): void => {
        if (!currentPerson) {
            return
        }

        const pathologiesPositiveFound = pathologiesWithMutations.map(
            (pathology) =>
                ({
                    type: pathology,
                    result: 'positive',
                }) as PathologyInformation
        )

        const pathologiesNegativeFound = pathologiesWithoutMutations.map(
            (pathology) =>
                ({
                    type: pathology,
                    result: 'negative',
                }) as PathologyInformation
        )

        dispatch(
            savePathologyInformation({
                pathologies: [
                    ...pathologiesPositiveFound,
                    ...pathologiesNegativeFound,
                ],
            })
        )
    }

    useEffect(() => {
        if (!currentPerson) {
            return
        }
        setPathologiesWithMutations(
            currentPerson?.pathologies?.pathologies
                .filter((info) => info.result === 'positive')
                .map((info) => info.type.toLowerCase()) || []
        )
    }, [currentPersonId])
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline">
                    {t('pathologies_dialog_title')}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader className={'text-left'}>
                    <DialogTitle>{t('pathologies_dialog_title')}</DialogTitle>
                    <DialogDescription>
                        {genderAwareTranslations(
                            'pathologies_dialog_description',
                            currentPerson,
                            { name: currentPerson?.name }
                        )}
                    </DialogDescription>
                </DialogHeader>
                <hr />
                <div className="grid gap-4 py-4">
                    <div className="flex flex-col flex-wrap items-start gap-4 mb-4">
                        <Label htmlFor="name" className="text-left">
                            {t('pathologies_positive_select_label')}:
                        </Label>
                        <ToggleGroup
                            type="multiple"
                            variant="outline"
                            className={`flex flex-wrap justify-start`}
                            value={pathologiesWithMutations}
                            onValueChange={(value) =>
                                setPathologiesWithMutations(value)
                            }
                        >
                            {pathologiesWithMutationSelection}
                        </ToggleGroup>
                    </div>
                    <div className="flex flex-col flex-wrap items-start gap-4 mb-4">
                        <Label htmlFor="name" className="text-left">
                            {t('pathologies_negative_select_label')}:
                        </Label>
                        <ToggleGroup
                            type="multiple"
                            variant="outline"
                            className={`flex flex-wrap justify-start`}
                            value={pathologiesWithoutMutations}
                            onValueChange={(value) =>
                                setPathologiesWithoutMutations(value)
                            }
                        >
                            {pathologiesWithoutMutationSelection}
                        </ToggleGroup>
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button
                            type="submit"
                            onSubmit={addPathologiesInformation}
                            onClick={addPathologiesInformation}
                            className={`mt-6`}
                        >
                            {t('add')}
                        </Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

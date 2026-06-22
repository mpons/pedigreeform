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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group.tsx'
import { MutationTestType } from '@/model/mutation-test-type.ts'
import { useGenderAwareTranslations } from '@/hooks/use-gender-aware-translations.ts'
import {
    saveMutationInformation,
    selectCurrentPerson,
} from '@/features/tree/tree-slice.ts'
import { MutationInformation } from '@/model/mutation-information.ts'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { useEffect, useState } from 'react'
import { DoctorOnly } from '@/components/conditional/DoctorOnly.tsx'

export function MutationsDialog() {
    const { t } = useTranslation()
    const genderAwareTranslations = useGenderAwareTranslations()
    const currentPerson = useSelector(selectCurrentPerson)

    const availableGenes = [
        'BRCA1',
        'BRCA2',
        'PALB2',
        'ATM',
        'CHEK2',
        'BARD1',
        'RAD51D',
        'RAD51C',
        'BRIP1',
    ]
    const currentPersonId = currentPerson?.id
    const dispatch = useDispatch()

    const [genesWithMutations, setGenesWithMutations] = useState<string[]>(
        currentPerson?.mutations?.mutations
            .filter((info) => info.result === 'positive')
            .map((info) => info.gene.toLowerCase()) || []
    )
    const [genesWithNoMutations, setGenesWithNoMutations] = useState<string[]>(
        currentPerson?.mutations?.mutations
            .filter((info) => info.result === 'negative')
            .map((info) => info.gene.toLowerCase()) || []
    )
    const [currentTestType, setCurrentTestType] = useState<
        MutationTestType | undefined
    >('T')

    const mutationGeneSelection = availableGenes.map((geneName) => (
        <ToggleGroupItem
            value={geneName.toLowerCase()}
            key={geneName}
            className={`data-[state=on]:bg-red-200`}
            disabled={genesWithNoMutations.includes(geneName.toLowerCase())}
        >
            {geneName}
        </ToggleGroupItem>
    ))
    const noMutationGeneSelection = availableGenes.map((geneName) => (
        <ToggleGroupItem
            value={geneName.toLowerCase()}
            key={geneName}
            className={`data-[state=on]:bg-green-200`}
            disabled={genesWithMutations.includes(geneName.toLowerCase())}
        >
            {geneName}
        </ToggleGroupItem>
    ))

    const addMutationInformation = (): void => {
        if (!currentPerson || !currentTestType) {
            return
        }

        const mutationsFound = genesWithMutations.map(
            (geneName) =>
                ({
                    gene: geneName,
                    testType: currentTestType,
                    result: 'positive',
                }) as MutationInformation
        )

        const noMutationsFound = genesWithNoMutations.map(
            (geneName) =>
                ({
                    gene: geneName,
                    testType: currentTestType,
                    result: 'negative',
                }) as MutationInformation
        )

        dispatch(
            saveMutationInformation({
                mutations: [...mutationsFound, ...noMutationsFound],
            })
        )

        setCurrentTestType('T')
    }

    useEffect(() => {
        if (!currentPerson) {
            return
        }
        setGenesWithMutations(
            currentPerson.mutations?.mutations
                .filter((info) => info.result === 'positive')
                .map((info) => info.gene.toLowerCase()) || []
        )
        setGenesWithNoMutations(
            currentPerson.mutations?.mutations
                .filter((info) => info.result === 'negative')
                .map((info) => info.gene.toLowerCase()) || []
        )
        setCurrentTestType('T')
    }, [currentPersonId, currentPerson?.mutations])

    const selectAllWithMutations = (): void => {
        setGenesWithNoMutations([])
        setGenesWithMutations(availableGenes.map((gene) => gene.toLowerCase()))
    }

    const selectAllWithoutMutations = (): void => {
        setGenesWithMutations([])
        setGenesWithNoMutations(
            availableGenes.map((gene) => gene.toLowerCase())
        )
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline">{t('mutation_dialog_title')}</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader className={'text-left'}>
                    <DialogTitle>{t('mutation_dialog_title')}</DialogTitle>
                    <DialogDescription>
                        {genderAwareTranslations(
                            'mutation_dialog_description',
                            currentPerson,
                            { name: currentPerson?.name }
                        )}
                    </DialogDescription>
                </DialogHeader>
                <hr />
                <div className="grid gap-4 py-4">
                    <div className="flex flex-wrap items-center gap-4 mb-4">
                        <div>
                            <Label htmlFor="name" className="text-left">
                                {t('mutation_found_on_select_label')}:
                            </Label>
                            <DoctorOnly>
                                <Button
                                    variant={'link'}
                                    onClick={selectAllWithMutations}
                                >
                                    {t('select_all')}
                                </Button>
                            </DoctorOnly>
                        </div>
                        <ToggleGroup
                            type="multiple"
                            variant="outline"
                            className={`flex flex-wrap justify-start`}
                            value={genesWithMutations}
                            onValueChange={(value) =>
                                setGenesWithMutations(value)
                            }
                        >
                            {mutationGeneSelection}
                        </ToggleGroup>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 mt-4">
                        <div>
                            <Label htmlFor="name" className="text-left">
                                {t('no_mutation_found_on_select_label')}:
                            </Label>

                            <DoctorOnly>
                                <Button
                                    variant={'link'}
                                    onClick={selectAllWithoutMutations}
                                >
                                    {t('select_all')}
                                </Button>
                            </DoctorOnly>
                        </div>
                        <ToggleGroup
                            type="multiple"
                            variant="outline"
                            value={genesWithNoMutations}
                            onValueChange={(value) =>
                                setGenesWithNoMutations(value)
                            }
                            className={`flex flex-wrap justify-start`}
                        >
                            {noMutationGeneSelection}
                        </ToggleGroup>
                    </div>
                    <DoctorOnly>
                        <>
                            <div className={`mt-8 font-bold`}>
                                {t('through')}:
                            </div>
                            <div className="items-center mt-3">
                                <RadioGroup
                                    defaultValue={currentTestType}
                                    className={'flex flex-row gap-6'}
                                    onValueChange={(value) =>
                                        setCurrentTestType(
                                            value as MutationTestType
                                        )
                                    }
                                >
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="T" id="t1" />
                                        <Label htmlFor="t1">
                                            {t('gene_test')}
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="S" id="t2" />
                                        <Label htmlFor="t2">
                                            {t('mutation_search')}
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>
                        </>
                    </DoctorOnly>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button
                            type="submit"
                            onSubmit={addMutationInformation}
                            onClick={addMutationInformation}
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

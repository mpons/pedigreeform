import { cn } from '@/lib/utils'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form.tsx'
import { Input } from './ui/input'
import { ComponentProps, useEffect, useState } from 'react'
import { Switch } from '@/components/ui/switch.tsx'
import { Label } from '@/components/ui/label.tsx'
import {
    saveCancerInformation,
    selectCurrentPerson,
} from '@/features/tree/tree-slice.ts'
import { useDispatch, useSelector } from 'react-redux'
import { useResetForm } from '@/hooks/use-reset-form.ts'
import { useTranslation } from 'react-i18next'
import { Textarea } from '@/components/ui/textarea.tsx'
import { useGenderAwareTranslations } from '@/hooks/use-gender-aware-translations.ts'
import { If } from '@/components/conditional/If.tsx'
import { DoctorOnly } from '@/components/conditional/DoctorOnly.tsx'
import { PatientOnly } from '@/components/conditional/PatientOnly.tsx'
import { Checkbox } from '@/components/ui/checkbox.tsx'

export const cancerInformationFormSchema = z.object({
    ageFirstBreastCancer: z.string().optional(),
    ageDcisBreastCancer: z.string().optional(),
    ageSecondBreastCancer: z.string().optional(),
    ageOvarianCancer: z.string().optional(),
    ageProstateCancer: z.string().optional(),
    agePancreaticCancer: z.string().optional(),
    otherCancerName: z.string().optional(),
    ageOtherCancer: z.string().optional(),
    isAshkenazi: z.coerce.boolean(),
    notes: z.string().optional(),
})

function CancerDataForm({ ...props }: ComponentProps<'div'>) {
    const { t } = useTranslation()
    const genderAwareTranslations = useGenderAwareTranslations()
    const currentPerson = useSelector(selectCurrentPerson)
    const currentPersonId = currentPerson?.id
    const dispatch = useDispatch()

    const currentPersonIsFemale = currentPerson?.gender === 'F'
    const [showFirstBreastCancer, setShowFirstBreastCancer] = useState<boolean>(
        (currentPerson?.ageFirstBreastCancer || 0) > 0
    )
    const [isDcisBreastCancer, setIsDcisBreastCancer] = useState<boolean>(
        (currentPerson?.ageDcisBreastCancer || 0) > 0
    )
    const [showSecondBreastCancer, setShowSecondBreastCancer] =
        useState<boolean>((currentPerson?.ageSecondBreastCancer || 0) > 0)
    const [showOvarianCancer, setShowOvarianCancer] = useState<boolean>(
        (currentPerson?.ageOvarianCancer || 0) > 0
    )
    const [showProstateCancer, setShowProstateCancer] = useState<boolean>(
        (currentPerson?.ageProstateCancer || 0) > 0
    )
    const [showPancreaticCancer, setShowPancreaticCancer] = useState<boolean>(
        (currentPerson?.agePancreaticCancer || 0) > 0
    )
    const [showOtherCancer, setShowOtherCancer] = useState<boolean>(
        currentPerson?.ageOtherCancer !== undefined
    )
    const form = useForm<z.infer<typeof cancerInformationFormSchema>>({
        resolver: zodResolver(cancerInformationFormSchema),
        values: {
            ageFirstBreastCancer:
                currentPerson?.ageFirstBreastCancer?.toString() || '',
            ageDcisBreastCancer:
                currentPerson?.ageDcisBreastCancer?.toString() || '',
            ageSecondBreastCancer:
                currentPerson?.ageSecondBreastCancer?.toString() || '',
            ageOvarianCancer: currentPerson?.ageOvarianCancer?.toString() || '',
            ageProstateCancer:
                currentPerson?.ageProstateCancer?.toString() || '',
            agePancreaticCancer:
                currentPerson?.agePancreaticCancer?.toString() || '',
            otherCancerName: currentPerson?.otherCancerName?.toString() || '',
            ageOtherCancer: currentPerson?.ageOtherCancer?.toString() || '',
            isAshkenazi: !!currentPerson?.isAshkenazi,
            notes: currentPerson?.notes,
        },
    })
    const reset = useResetForm(form)

    useEffect(() => {
        reset({
            ageFirstBreastCancer:
                currentPerson?.ageFirstBreastCancer?.toString() || '',
            ageDcisBreastCancer:
                currentPerson?.ageDcisBreastCancer?.toString() || '',
            ageSecondBreastCancer:
                currentPerson?.ageSecondBreastCancer?.toString() || '',
            ageOvarianCancer: currentPerson?.ageOvarianCancer?.toString() || '',
            ageProstateCancer:
                currentPerson?.ageProstateCancer?.toString() || '',
            agePancreaticCancer:
                currentPerson?.agePancreaticCancer?.toString() || '',
            otherCancerName: currentPerson?.otherCancerName || '',
            ageOtherCancer: currentPerson?.ageOtherCancer?.toString() || '',
            isAshkenazi: !!currentPerson?.isAshkenazi,
            notes: currentPerson?.notes,
        })
        setShowFirstBreastCancer(
            !!currentPerson?.ageFirstBreastCancer ||
                !!currentPerson?.ageDcisBreastCancer
        )
        setShowSecondBreastCancer(!!currentPerson?.ageSecondBreastCancer)
        setShowOvarianCancer(!!currentPerson?.ageOvarianCancer)
        setShowProstateCancer(!!currentPerson?.ageProstateCancer)
        setShowPancreaticCancer(!!currentPerson?.agePancreaticCancer)
        setShowOtherCancer(!!currentPerson?.ageOtherCancer)
    }, [currentPersonId])

    function onSubmit(values: z.infer<typeof cancerInformationFormSchema>) {
        dispatch(saveCancerInformation(values))
    }

    const getAgeRelativeToYear = (year: number): number | undefined => {
        const birthYear = currentPerson?.birthYear
        if (!birthYear) {
            return
        }
        return year - birthYear
    }

    const toggleShowFirstBreastCancer = () => {
        if (showFirstBreastCancer) {
            form.setValue('ageFirstBreastCancer', undefined)
            form.setValue('ageDcisBreastCancer', undefined)
            setIsDcisBreastCancer(false)
        } else {
            setDefaultAge('ageFirstBreastCancer')
        }
        setShowFirstBreastCancer(!showFirstBreastCancer)
    }
    const toggleIsDcisBreastCancer = () => {
        form.setValue('ageFirstBreastCancer', undefined)
        form.setValue('ageDcisBreastCancer', undefined)
        if (isDcisBreastCancer) {
            form.setValue(
                'ageFirstBreastCancer',
                currentPerson?.ageDcisBreastCancer?.toString()
            )
        } else {
            form.setValue(
                'ageDcisBreastCancer',
                currentPerson?.ageFirstBreastCancer?.toString()
            )
        }
        setIsDcisBreastCancer(!isDcisBreastCancer)
    }

    const toggleShowSecondBreastCancer = () => {
        if (showSecondBreastCancer) {
            form.setValue('ageSecondBreastCancer', undefined)
        } else {
            setDefaultAge('ageSecondBreastCancer')
        }
        setShowSecondBreastCancer(!showSecondBreastCancer)
    }

    const toggleShowOvarianCancer = () => {
        if (showOvarianCancer) {
            form.setValue('ageOvarianCancer', undefined)
        } else {
            setDefaultAge('ageOvarianCancer')
        }
        setShowOvarianCancer(!showOvarianCancer)
    }

    const toggleShowProstateCancer = () => {
        if (showProstateCancer) {
            form.setValue('ageProstateCancer', undefined)
        } else {
            setDefaultAge('ageProstateCancer')
        }
        setShowProstateCancer(!showProstateCancer)
    }

    const toggleShowPancreaticCancer = () => {
        if (showPancreaticCancer) {
            form.setValue('agePancreaticCancer', undefined)
        } else {
            setDefaultAge('agePancreaticCancer')
        }
        setShowPancreaticCancer(!showPancreaticCancer)
    }

    const toggleShowOtherCancer = () => {
        if (showOtherCancer) {
            form.setValue('ageOtherCancer', undefined)
            form.setValue('otherCancerName', undefined)
        }

        setShowOtherCancer(!showOtherCancer)
    }

    const computeAge = (
        element: HTMLInputElement,
        fieldName: keyof z.infer<typeof cancerInformationFormSchema>
    ) => {
        if (element.value === '?') {
            return
        }

        let value = Number(element.value)

        if (!value) {
            // No value was entered, we are going to take either the death year as diagnostic age or the current year
            value = currentPerson?.deathYear
                ? currentPerson.deathYear
                : new Date().getFullYear()
        }

        if (value > 150) {
            const age = getAgeRelativeToYear(value)
            form.setValue(fieldName, age ? String(age) : element.value)
            onSubmit(form.getValues())
        }
    }

    const setDefaultAge = (
        fieldName: keyof z.infer<typeof cancerInformationFormSchema>
    ) => {
        const value = currentPerson?.deathYear
            ? currentPerson.deathYear
            : new Date().getFullYear()
        const age = getAgeRelativeToYear(value)

        form.setValue(fieldName, String(age))
    }

    return (
        currentPerson && (
            <div
                className={cn(
                    `border rounded-xl flex flex-col p-4`,
                    props.className
                )}
            >
                <h2
                    className={`text-xl font-bold mb-4`}
                    dangerouslySetInnerHTML={{
                        __html: genderAwareTranslations(
                            'cancer_info_title',
                            currentPerson,
                            { name: currentPerson.name }
                        ),
                    }}
                ></h2>
                <PatientOnly>
                    <p className={`text text-gray-500 mb-8`}>
                        {t('cancer_diagnosis_age_warning')}
                    </p>
                </PatientOnly>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        onChange={form.handleSubmit(onSubmit)}
                        className="flex flex-col gap-6"
                    >
                        <div className="flex items-center space-x-2">
                            <Switch
                                id="toggleFirstBReastCancer"
                                checked={showFirstBreastCancer}
                                onClick={toggleShowFirstBreastCancer}
                            />
                            <Label htmlFor="toggleFirstBReastCancer">
                                {t('first_breast_cancer_toggle')}
                            </Label>
                        </div>
                        <If c={showFirstBreastCancer}>
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="ageDcisBreastCancer"
                                    checked={isDcisBreastCancer}
                                    onCheckedChange={() =>
                                        toggleIsDcisBreastCancer()
                                    }
                                />
                                <Label htmlFor="ageDcisBreastCancer">
                                    {t('dcis_breast_cancer_toggle')}
                                </Label>
                            </div>
                            {!isDcisBreastCancer && (
                                <FormField
                                    control={form.control}
                                    name="ageFirstBreastCancer"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    'first_breast_cancer_field_title'
                                                )}
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="number"
                                                    {...field}
                                                    onBlur={(e) => {
                                                        computeAge(
                                                            e.target,
                                                            'ageFirstBreastCancer'
                                                        )
                                                    }}
                                                />
                                            </FormControl>
                                            <FormDescription>
                                                {t(
                                                    'first_breast_cancer_field_help'
                                                )}
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}
                            {isDcisBreastCancer && (
                                <FormField
                                    control={form.control}
                                    name="ageDcisBreastCancer"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    'first_breast_cancer_field_title'
                                                )}
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="number"
                                                    {...field}
                                                    onBlur={(e) => {
                                                        computeAge(
                                                            e.target,
                                                            'ageDcisBreastCancer'
                                                        )
                                                    }}
                                                />
                                            </FormControl>
                                            <FormDescription>
                                                {t(
                                                    'first_breast_cancer_field_help'
                                                )}
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}
                        </If>

                        <div className="flex items-center space-x-2">
                            <Switch
                                id="toggleSecondBreastCancer"
                                checked={showSecondBreastCancer}
                                onClick={toggleShowSecondBreastCancer}
                            />
                            <Label htmlFor="toggleSecondBreastCancer">
                                {t('second_breast_cancer_toggle')}
                            </Label>
                        </div>
                        <If c={showSecondBreastCancer}>
                            <FormField
                                control={form.control}
                                name="ageSecondBreastCancer"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            {t(
                                                'second_breast_cancer_field_title'
                                            )}
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                {...field}
                                                onBlur={(e) => {
                                                    computeAge(
                                                        e.target,
                                                        'ageSecondBreastCancer'
                                                    )
                                                }}
                                            />
                                        </FormControl>
                                        <FormDescription>
                                            {t(
                                                'second_breast_cancer_field_help'
                                            )}
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </If>
                        <If c={currentPersonIsFemale}>
                            <>
                                <div className="flex items-center space-x-2">
                                    <Switch
                                        id="toggleOvarianCancer"
                                        checked={showOvarianCancer}
                                        onClick={toggleShowOvarianCancer}
                                    />
                                    <Label htmlFor="toggleOvarianCancer">
                                        {t('ovarian_cancer_toggle')}
                                    </Label>
                                </div>
                                <If c={showOvarianCancer}>
                                    <FormField
                                        control={form.control}
                                        name="ageOvarianCancer"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        'ovarian_cancer_field_title'
                                                    )}
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="number"
                                                        {...field}
                                                        onBlur={(e) => {
                                                            computeAge(
                                                                e.target,
                                                                'ageOvarianCancer'
                                                            )
                                                        }}
                                                    />
                                                </FormControl>
                                                <FormDescription>
                                                    {t(
                                                        'ovarian_cancer_field_help'
                                                    )}
                                                </FormDescription>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </If>
                            </>
                        </If>
                        <If c={!currentPersonIsFemale}>
                            <>
                                <div className="flex items-center space-x-2">
                                    <Switch
                                        id="toggleProstateCancer"
                                        checked={showProstateCancer}
                                        onClick={toggleShowProstateCancer}
                                    />
                                    <Label htmlFor="toggleProstateCancer">
                                        {t('prostate_cancer_toggle')}
                                    </Label>
                                </div>
                                <If c={showProstateCancer}>
                                    <FormField
                                        control={form.control}
                                        name="ageProstateCancer"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        'prostate_cancer_field_title'
                                                    )}
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="number"
                                                        {...field}
                                                        onBlur={(e) => {
                                                            computeAge(
                                                                e.target,
                                                                'ageProstateCancer'
                                                            )
                                                        }}
                                                    />
                                                </FormControl>
                                                <FormDescription>
                                                    {t(
                                                        'prostate_cancer_field_help'
                                                    )}
                                                </FormDescription>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </If>
                            </>
                        </If>
                        <div className="flex items-center space-x-2">
                            <Switch
                                id="togglePancreaticCancer"
                                checked={showPancreaticCancer}
                                onClick={toggleShowPancreaticCancer}
                            />
                            <Label htmlFor="togglePancreaticCancer">
                                {t('pancreatic_cancer_toggle')}
                            </Label>
                        </div>
                        <If c={showPancreaticCancer}>
                            <FormField
                                control={form.control}
                                name="agePancreaticCancer"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            {t('pancreatic_cancer_field_title')}
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                {...field}
                                                onBlur={(e) => {
                                                    computeAge(
                                                        e.target,
                                                        'agePancreaticCancer'
                                                    )
                                                }}
                                            />
                                        </FormControl>
                                        <FormDescription>
                                            {t('pancreatic_cancer_field_help')}
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </If>

                        <div className="flex items-center space-x-2">
                            <Switch
                                id="toggleOtherCancer"
                                checked={showOtherCancer}
                                onClick={toggleShowOtherCancer}
                            />
                            <Label htmlFor="toggleOtherCancer">
                                {t('other_cancer_toggle')}
                            </Label>
                        </div>
                        <If c={showOtherCancer}>
                            <>
                                <FormField
                                    control={form.control}
                                    name="otherCancerName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    'other_cancer_name_field_title'
                                                )}
                                            </FormLabel>
                                            <FormControl>
                                                <Input {...field} />
                                            </FormControl>
                                            <FormDescription>
                                                {t(
                                                    'other_cancer_name_field_help'
                                                )}
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="ageOtherCancer"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t('other_cancer_field_title')}
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="text"
                                                    {...field}
                                                    onBlur={(e) => {
                                                        computeAge(
                                                            e.target,
                                                            'ageOtherCancer'
                                                        )
                                                    }}
                                                />
                                            </FormControl>
                                            <FormDescription>
                                                {t('other_cancer_field_help')}
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </>
                        </If>
                        <DoctorOnly>
                            <FormField
                                control={form.control}
                                name="notes"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col items-start justify-start">
                                        <div className="space-y-0.5">
                                            <FormLabel className="text-base">
                                                {t('notes_title')}
                                            </FormLabel>
                                        </div>
                                        <FormControl>
                                            <Textarea
                                                value={field.value}
                                                onChange={field.onChange}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />

                            {/*<FormField*/}
                            {/*    control={form.control}*/}
                            {/*    name="isAshkenazi"*/}
                            {/*    render={({ field }) => (*/}
                            {/*        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">*/}
                            {/*            <div className="space-y-0.5">*/}
                            {/*                <FormLabel className="text-base">*/}
                            {/*                    {t('ashkenazi_field_title')}*/}
                            {/*                </FormLabel>*/}
                            {/*                <FormDescription>*/}
                            {/*                    {genderAwareTranslations(*/}
                            {/*                        'ashkenazi_field_help',*/}
                            {/*                        currentPerson,*/}
                            {/*                        { name: currentPerson.name }*/}
                            {/*                    )}*/}
                            {/*                </FormDescription>*/}
                            {/*            </div>*/}
                            {/*            <FormControl>*/}
                            {/*                <Switch*/}
                            {/*                    checked={field.value}*/}
                            {/*                    onCheckedChange={field.onChange}*/}
                            {/*                />*/}
                            {/*            </FormControl>*/}
                            {/*        </FormItem>*/}
                            {/*    )}*/}
                            {/*/>*/}
                        </DoctorOnly>
                    </form>
                </Form>
            </div>
        )
    )
}

export default CancerDataForm

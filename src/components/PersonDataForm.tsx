import { cn } from '@/lib/utils'
import { RadioGroup, RadioGroupItem } from './ui/radio-group'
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
import { useDispatch, useSelector } from 'react-redux'
import {
    defineCurrentPersonAsIndexPatient,
    savePersonalInformation,
    selectCurrentPerson,
    selectCurrentPersonIdenticalTwinsCandidates,
    selectSateFamilyId,
} from '@/features/tree/tree-slice.ts'
import { Switch } from '@/components/ui/switch.tsx'
import { ComponentProps, useEffect, useState } from 'react'
import { useResetForm } from '@/hooks/use-reset-form.ts'
import { useTranslation } from 'react-i18next'
import { Label } from '@/components/ui/label.tsx'
import { Checkbox } from '@/components/ui/checkbox.tsx'
import { useGenderAwareTranslations } from '@/hooks/use-gender-aware-translations.ts'
import { If } from '@/components/conditional/If.tsx'
import { Button } from '@/components/ui/button.tsx'
import { PatientOnly } from '@/components/conditional/PatientOnly.tsx'
import { DoctorOnly } from '@/components/conditional/DoctorOnly.tsx'
import { useNavigate } from 'react-router'

export const personalInformationFormSchema = z.object({
    gender: z.enum(['F', 'M', 'U']),
    birthYear: z.string().optional(),
    name: z.coerce.string().optional(),
    dead: z.coerce.boolean(),
    deathYear: z.string().optional(),
    isStillBorn: z.coerce.boolean().optional(),
    isAborted: z.coerce.boolean().optional(),
    height: z.string().optional(),
    weight: z.string().optional(),
    ageFirstMenstruation: z.string().optional(),
    twins: z.array(z.string()).optional(),
})

function PersonDataForm({ ...props }: ComponentProps<'div'>) {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const genderAwareTranslations = useGenderAwareTranslations()
    const currentPerson = useSelector(selectCurrentPerson)
    const currentFamilyId = useSelector(selectSateFamilyId)
    const directSiblings = useSelector(
        selectCurrentPersonIdenticalTwinsCandidates
    )
    const currentPersonId = currentPerson?.id
    const dispatch = useDispatch()
    const [showIdenticalTwin, setShowIdenticalTwin] = useState<boolean>(
        !!currentPerson?.identicalTwins?.length
    )
    const currentPersonHasChildren = (currentPerson?.children || []).length > 0
    const form = useForm<z.infer<typeof personalInformationFormSchema>>({
        resolver: zodResolver(personalInformationFormSchema),
        values: {
            birthYear: currentPerson?.birthYear?.toString() || '',
            gender: currentPerson?.gender || 'U',
            name: currentPerson?.name,
            dead: currentPerson?.isDead || false,
            deathYear: currentPerson?.deathYear?.toString() || '',
            isStillBorn: currentPerson?.isStillBorn,
            isAborted: currentPerson?.isAborted,
            ageFirstMenstruation:
                currentPerson?.ageFirstMenstruation?.toString() || '',
            height: currentPerson?.height?.toString() || '',
            weight: currentPerson?.weight?.toString() || '',
            twins: currentPerson?.identicalTwins || [],
        },
    })

    function onSubmit(values: z.infer<typeof personalInformationFormSchema>) {
        dispatch(savePersonalInformation(values))
    }

    const changeIndexPatientTrigger = () => {
        dispatch(defineCurrentPersonAsIndexPatient())
    }
    const reset = useResetForm(form)

    useEffect(() => {
        reset({
            birthYear: currentPerson?.birthYear?.toString() || '',
            gender: currentPerson?.gender || 'U',
            name: currentPerson?.name,
            dead: currentPerson?.isDead || false,
            deathYear: currentPerson?.deathYear?.toString() || '',
            isStillBorn: currentPerson?.isStillBorn,
            isAborted: currentPerson?.isAborted,
            ageFirstMenstruation:
                currentPerson?.ageFirstMenstruation?.toString() || '',
            height: currentPerson?.height?.toString() || '',
            weight: currentPerson?.weight?.toString() || '',
            twins: currentPerson?.identicalTwins || [],
        })
        setShowIdenticalTwin(!!currentPerson?.identicalTwins?.length)
    }, [currentPersonId])

    useEffect(() => {
        if (!currentFamilyId) {
            return
        }
        navigate(`/${currentFamilyId}/person`)
    }, [currentFamilyId])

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
                        'personal_data',
                        currentPerson,
                        {
                            name: currentPerson?.name || '',
                        }
                    ),
                }}
            ></h2>

            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    onChange={form.handleSubmit(onSubmit)}
                    className="flex flex-col gap-6"
                >
                    <FormField
                        control={form.control}
                        name="gender"
                        render={({ field }) => (
                            <FormItem className="space-y-3">
                                <FormControl>
                                    <RadioGroup
                                        value={field.value}
                                        onValueChange={field.onChange}
                                        className="flex flex-row gap-4"
                                    >
                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                            <FormControl>
                                                <RadioGroupItem value="F" />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                                {t('female')}
                                            </FormLabel>
                                        </FormItem>
                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                            <FormControl>
                                                <RadioGroupItem value="M" />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                                {t('male')}
                                            </FormLabel>
                                        </FormItem>
                                    </RadioGroup>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t('name')}</FormLabel>
                                <FormControl>
                                    <Input {...field} />
                                </FormControl>
                                <PatientOnly>
                                    <FormDescription>
                                        {t('person_name')}
                                    </FormDescription>
                                </PatientOnly>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="birthYear"
                        render={() => (
                            <FormItem>
                                <FormLabel>{t('birth_year_title')}</FormLabel>
                                <FormControl>
                                    <Input
                                        {...form.register('birthYear', {
                                            validate: (value) =>
                                                value === undefined ||
                                                !isNaN(parseInt(value)),
                                        })}
                                    />
                                </FormControl>
                                <PatientOnly>
                                    <FormDescription>
                                        {t('birth_year_help')}
                                    </FormDescription>
                                </PatientOnly>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <If c={!!currentPerson && !currentPerson.isMe}>
                        <FormField
                            control={form.control}
                            name="dead"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                    <div className="space-y-0.5">
                                        <FormLabel className="text-base">
                                            {t('deceased_field_title')}
                                        </FormLabel>
                                        <PatientOnly>
                                            <FormDescription>
                                                {genderAwareTranslations(
                                                    'deceased_field_help',
                                                    currentPerson,
                                                    {
                                                        name: currentPerson!
                                                            .name,
                                                    }
                                                )}
                                            </FormDescription>
                                        </PatientOnly>
                                    </div>
                                    <FormControl>
                                        <Switch
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        {form.getValues().dead && !currentPersonHasChildren && (
                            <FormField
                                control={form.control}
                                name="isStillBorn"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                        <div className="space-y-0.5">
                                            <FormLabel className="text-base">
                                                {t('stillborn_field_title')}
                                            </FormLabel>
                                        </div>
                                        <FormControl>
                                            <Switch
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                        )}
                        {form.getValues().dead && !currentPersonHasChildren && (
                            <FormField
                                control={form.control}
                                name="isAborted"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                        <div className="space-y-0.5">
                                            <FormLabel className="text-base">
                                                {t('abortion_field_title')}
                                            </FormLabel>
                                        </div>
                                        <FormControl>
                                            <Switch
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                        )}
                        {form.getValues().dead && (
                            <FormField
                                control={form.control}
                                name="deathYear"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('death_year')}</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormDescription>
                                            {genderAwareTranslations(
                                                'death_year_description',
                                                currentPerson,
                                                { name: currentPerson!.name }
                                            )}
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}
                    </If>
                    {currentPerson?.isMe && (
                        <>
                            <FormField
                                control={form.control}
                                name="height"
                                render={() => (
                                    <FormItem>
                                        <FormLabel>{t('height')}</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="150"
                                                type={'number'}
                                                {...form.register('height', {
                                                    validate: (value) =>
                                                        value === undefined ||
                                                        !isNaN(parseInt(value)),
                                                })}
                                            />
                                        </FormControl>
                                        <FormDescription>
                                            {t('height_help')}
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="weight"
                                render={() => (
                                    <FormItem>
                                        <FormLabel>{t('weight')}</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="70"
                                                type={'number'}
                                                {...form.register('weight', {
                                                    validate: (value) =>
                                                        value === undefined ||
                                                        !isNaN(parseInt(value)),
                                                })}
                                            />
                                        </FormControl>
                                        <FormDescription>
                                            {t('weight_help')}
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            {currentPerson.gender === 'F' && (
                                <FormField
                                    control={form.control}
                                    name="ageFirstMenstruation"
                                    render={() => (
                                        <FormItem>
                                            <FormLabel>
                                                {t('age_menarche_title')}
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="12"
                                                    {...form.register(
                                                        'ageFirstMenstruation',
                                                        {
                                                            validate: (value) =>
                                                                value ===
                                                                    undefined ||
                                                                !isNaN(
                                                                    parseInt(
                                                                        value
                                                                    )
                                                                ),
                                                        }
                                                    )}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}
                        </>
                    )}
                    {directSiblings && directSiblings.length > 0 && (
                        <div className="flex items-center space-x-2">
                            <Switch
                                id="toggleIdenticalTwin"
                                checked={showIdenticalTwin}
                                onClick={() => {
                                    const next = !showIdenticalTwin
                                    setShowIdenticalTwin(next)
                                    // Turning the toggle off must clear any
                                    // existing twin selection and persist it,
                                    // otherwise the relationship can't be undone.
                                    if (!next) {
                                        form.setValue('twins', [])
                                        form.handleSubmit(onSubmit)()
                                    }
                                }}
                            />
                            <Label htmlFor="toggleIdenticalTwin">
                                {t('identical_twin_toggle')}
                            </Label>
                        </div>
                    )}
                    {showIdenticalTwin &&
                        directSiblings &&
                        directSiblings.length > 0 && (
                            <FormField
                                control={form.control}
                                name="twins"
                                render={() => (
                                    <FormItem>
                                        <div className="mb-4">
                                            <FormLabel className="text-base">
                                                {t(
                                                    'select_identical_twins_title'
                                                )}
                                            </FormLabel>
                                            <FormDescription>
                                                {t(
                                                    'select_identical_twins_help'
                                                )}
                                            </FormDescription>
                                        </div>
                                        {directSiblings.map((sibling) => (
                                            <FormField
                                                key={sibling.id}
                                                control={form.control}
                                                name="twins"
                                                render={({ field }) => {
                                                    return (
                                                        <FormItem
                                                            key={sibling.id}
                                                            className="flex flex-row items-start space-x-3 space-y-0"
                                                        >
                                                            <FormControl>
                                                                <Checkbox
                                                                    checked={field.value?.includes(
                                                                        sibling.id
                                                                    )}
                                                                    onCheckedChange={(
                                                                        checked
                                                                    ) => {
                                                                        return checked
                                                                            ? field.onChange(
                                                                                  [
                                                                                      ...(field.value ||
                                                                                          []),
                                                                                      sibling.id,
                                                                                  ]
                                                                              )
                                                                            : field.onChange(
                                                                                  field.value?.filter(
                                                                                      (
                                                                                          value
                                                                                      ) =>
                                                                                          value !==
                                                                                          sibling.id
                                                                                  )
                                                                              )
                                                                    }}
                                                                />
                                                            </FormControl>
                                                            <FormLabel className="font-normal">
                                                                {sibling.name}
                                                            </FormLabel>
                                                        </FormItem>
                                                    )
                                                }}
                                            />
                                        ))}
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}
                    <DoctorOnly>
                        <Button
                            variant={'outline'}
                            className={`mt-12`}
                            onClick={changeIndexPatientTrigger}
                        >
                            {t('make_index_patient')}
                        </Button>
                    </DoctorOnly>
                </form>
            </Form>
        </div>
    )
}

export default PersonDataForm

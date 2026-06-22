import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion.tsx'
import PersonLink from '@/components/PersonLink.tsx'
import { Button } from '@/components/ui/button.tsx'
import {
    addChild,
    addParents,
    addPartner,
    addSibling,
    changeFather,
    changeMother,
    selectCurrentPerson,
    selectAllFamilyFemales,
    selectAllFamilyMales,
} from '@/features/tree/tree-slice.ts'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '@/store/store.ts'
import { ComponentProps, useState } from 'react'
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from './ui/select'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils.ts'
import { useGenderAwareTranslations } from '@/hooks/use-gender-aware-translations.ts'

function PersonNavigation({ ...props }: ComponentProps<'div'>) {
    const { t } = useTranslation()

    const [isChangeFather, setIsChangeFather] = useState<boolean>(false)
    const [isChangeMother, setIsChangeMother] = useState<boolean>(false)

    const genderAwareTranslations = useGenderAwareTranslations()
    const currentPerson = useSelector(selectCurrentPerson)
    const currentPersonId = currentPerson?.id
    const allMales = useSelector(selectAllFamilyMales)
    const allFemales = useSelector(selectAllFamilyFemales)
    const members = useSelector((state: RootState) => state.tree.members)

    const father = currentPerson?.father
        ? members[currentPerson.father]
        : undefined
    const mother = currentPerson?.mother
        ? members[currentPerson.mother]
        : undefined
    const numberOfParents = (father ? 1 : 0) + (mother ? 1 : 0)
    const siblings = (mother?.children || []).filter(
        (id) => id !== currentPersonId
    )
    const children =
        currentPerson?.children.filter((childId) => !!childId) || []
    const dispatch = useDispatch()

    const triggerAddParents = () => {
        dispatch(addParents())
    }

    const addSister = () => {
        if (currentPerson && !currentPerson.father && !currentPerson.mother) {
            dispatch(addParents())
        }
        dispatch(addSibling('sister'))
    }

    const addBrother = () => {
        if (currentPerson && !currentPerson.father && !currentPerson.mother) {
            dispatch(addParents())
        }
        dispatch(addSibling('brother'))
    }

    const addDaughter = () => {
        if (currentPerson && !currentPerson.partners.length) {
            dispatch(addPartner())
        }
        dispatch(addChild('daughter'))
    }

    const addSon = () => {
        if (currentPerson && !currentPerson.partners.length) {
            dispatch(addPartner())
        }
        dispatch(addChild('son'))
    }

    const triggerAddPartner = () => {
        dispatch(addPartner())
    }

    const triggerChangeFather = (fatherId: string) => {
        dispatch(changeFather(fatherId))
        setIsChangeFather(false)
    }

    const triggerChangeMother = (motherId: string) => {
        dispatch(changeMother(motherId))
        setIsChangeMother(false)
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
                    className={`text-xl font-bold mb-3`}
                    dangerouslySetInnerHTML={{
                        __html: genderAwareTranslations(
                            'family_structure',
                            currentPerson,
                            { name: currentPerson.name || '' }
                        ),
                    }}
                ></h2>
                <p className={`text-gray-500 mb-8`}>
                    {genderAwareTranslations(
                        'family_structure_help',
                        currentPerson,
                        { name: currentPerson.name || '' }
                    )}
                </p>
                <div className={`flex flex-col lg:gap-3 `}>
                    <Accordion type="single" collapsible className={`flex-1`}>
                        <AccordionItem value="item-1">
                            <AccordionTrigger>
                                {genderAwareTranslations(
                                    'parents_of',
                                    currentPerson,
                                    {
                                        person: currentPerson.name,
                                        count: numberOfParents.toString(),
                                    }
                                )}
                            </AccordionTrigger>
                            <AccordionContent className={`flex flex-col gap-4`}>
                                {father && !isChangeFather && (
                                    <PersonLink
                                        person={father}
                                        edit={() => setIsChangeFather(true)}
                                    />
                                )}
                                {father && isChangeFather && (
                                    <Select
                                        onValueChange={(value) =>
                                            triggerChangeFather(value)
                                        }
                                    >
                                        <SelectTrigger className="w-[180px]">
                                            <SelectValue
                                                placeholder={t('select_father')}
                                            />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                {allMales.map((person) => (
                                                    <SelectItem
                                                        value={person.id}
                                                        key={person.id}
                                                    >
                                                        {person.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                )}
                                {mother && !isChangeMother && (
                                    <PersonLink
                                        person={mother}
                                        edit={() => setIsChangeMother(true)}
                                    />
                                )}
                                {mother && isChangeMother && (
                                    <Select
                                        onValueChange={(value) =>
                                            triggerChangeMother(value)
                                        }
                                    >
                                        <SelectTrigger className="w-[180px]">
                                            <SelectValue
                                                placeholder={t('select_mother')}
                                            />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                {allFemales.map((person) => (
                                                    <SelectItem
                                                        value={person.id}
                                                        key={person.id}
                                                    >
                                                        {person.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                )}
                                {!father && !mother && (
                                    <Button onClick={() => triggerAddParents()}>
                                        {t('add_parents')}
                                    </Button>
                                )}
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                    <Accordion type="single" collapsible className={`flex-1`}>
                        <AccordionItem value="item-2">
                            <AccordionTrigger>
                                {genderAwareTranslations(
                                    'children_of',
                                    currentPerson,
                                    {
                                        person: currentPerson.name,
                                        count: children.length.toString(),
                                    }
                                )}
                            </AccordionTrigger>
                            <AccordionContent className={`flex flex-col gap-4`}>
                                {children.map((childId) => (
                                    <PersonLink
                                        key={childId}
                                        person={members[childId]}
                                    />
                                ))}
                                <Button onClick={() => addDaughter()}>
                                    {t('add_daughter')}
                                </Button>

                                <Button onClick={() => addSon()}>
                                    {t('add_son')}
                                </Button>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                    <Accordion type="single" collapsible className={`flex-1`}>
                        <AccordionItem value="item-3">
                            <AccordionTrigger>
                                {genderAwareTranslations(
                                    'siblings',
                                    currentPerson,
                                    {
                                        person: currentPerson.name,
                                        count: siblings.length.toString(),
                                    }
                                )}
                            </AccordionTrigger>
                            <AccordionContent className={`flex flex-col gap-4`}>
                                {siblings.map((siblingId) => (
                                    <PersonLink
                                        key={siblingId}
                                        person={members[siblingId]}
                                    />
                                ))}
                                <Button onClick={() => addSister()}>
                                    {t('add_sister')}
                                </Button>
                                <Button onClick={() => addBrother()}>
                                    {t('add_brother')}
                                </Button>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                    <Accordion type="single" collapsible className={`flex-1`}>
                        <AccordionItem value="item-4">
                            <AccordionTrigger>
                                {genderAwareTranslations(
                                    'partners',
                                    currentPerson,
                                    {
                                        person: currentPerson.name,
                                        count: currentPerson.partners.length.toString(),
                                    }
                                )}
                            </AccordionTrigger>
                            <AccordionContent className={`flex flex-col gap-4`}>
                                {currentPerson.partners.map((partnerId) => (
                                    <PersonLink
                                        key={partnerId}
                                        person={members[partnerId]}
                                    />
                                ))}
                                <Button onClick={() => triggerAddPartner()}>
                                    {t('partners')}
                                </Button>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </div>
            </div>
        )
    )
}

export default PersonNavigation

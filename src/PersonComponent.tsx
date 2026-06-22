import PersonHeader from '@/components/PersonHeader.tsx'
import PersonNavigation from '@/components/PersonNavigation.tsx'
import PersonDataForm from '@/components/PersonDataForm.tsx'
import { useParams } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import {
    familyIdChanged,
    meSelected,
    personSelected,
    selectCurrentPerson,
} from '@/features/tree/tree-slice.ts'
import { useEffect } from 'react'
import Alert from '@/components/Alert.tsx'
import CancerDataForm from '@/components/CancerDataForm.tsx'
import PersonActions from './components/PersonActions'
import MutationsDataForm from '@/components/MutationsDataForm.tsx'
import { TreeRender } from '@/components/TreeRender.tsx'
import { DoctorOnly } from '@/components/conditional/DoctorOnly.tsx'
import { PatientOnly } from '@/components/conditional/PatientOnly.tsx'
import { RootState } from '@/store/store.ts'
import { Button } from '@/components/ui/button.tsx'
import { PersonForms } from '@/components/PersonForms.tsx'
import {
    Sheet,
    SheetContent,
    SheetFooter,
    SheetHeader,
    SheetOverlay,
    SheetTitle,
} from '@/components/ui/sheet.tsx'
import { personEditModeToggled } from '@/features/ui/ui-slice.ts'
import { t } from 'i18next'
import { useAppVersion } from '@/hooks/use-app-version.ts'

function PersonComponent() {
    const { fullId } = useParams()
    const dispatch = useDispatch()
    const isFullView = useSelector((state: RootState) => state.ui.isFullView)
    const isPersonEditMode = useSelector(
        (state: RootState) => state.ui.isPersonEditMode
    )
    const currentPerson = useSelector(selectCurrentPerson)
    const isAppVersion = useAppVersion()
    const isDoctorVersion = isAppVersion('doctor')

    const { id } = useParams()
    useEffect(() => {
        if (fullId) {
            dispatch(familyIdChanged(fullId))
        }
        if (id) {
            dispatch(personSelected(id))
        } else {
            dispatch(meSelected())
        }
    }, [dispatch, id, fullId])

    return (
        <>
            <PatientOnly>
                <div className={`px-6`}>
                    <div className={`flex gap-6`}>
                        <div
                            className={`py-12 flex flex-col w-full max-w-5xl m-auto`}
                        >
                            <PersonHeader />
                            <div className={`flex flex-col gap-12 w-full`}>
                                <PersonNavigation />
                                <div
                                    className={`flex flex-col md:flex-row gap-6 w-full`}
                                >
                                    <PersonDataForm
                                        className={`w-full md:w-1/2`}
                                    />
                                    <CancerDataForm
                                        className={`w-full md:w-1/2`}
                                    />
                                </div>
                                <MutationsDataForm />
                                <PersonActions />
                            </div>
                            <Alert />
                        </div>
                    </div>
                </div>
            </PatientOnly>
            <DoctorOnly>
                <div
                    className={
                        isFullView || isDoctorVersion ? `px-12 py-6` : `p-12`
                    }
                >
                    <PersonHeader />
                    <div className={`flex gap-6`}>
                        {!isFullView && (
                            <div className={`py-12 flex flex-col w-5/12`}>
                                <PersonForms />
                            </div>
                        )}
                        {isFullView && (
                            <Sheet defaultOpen={false} open={isPersonEditMode}>
                                <SheetOverlay
                                    className={`bg-black/20`}
                                    onClick={() =>
                                        dispatch(personEditModeToggled())
                                    }
                                >
                                    <SheetContent
                                        className="sm:max-w-[800px] overflow-y-auto z-50"
                                        onClick={(e) => e.stopPropagation()}
                                        onClose={() =>
                                            dispatch(personEditModeToggled())
                                        }
                                        onEscapeKeyDown={() =>
                                            dispatch(personEditModeToggled())
                                        }
                                    >
                                        <SheetHeader>
                                            <SheetTitle
                                                className={`text-2xl mb-8`}
                                            >
                                                {currentPerson?.name || ''}
                                            </SheetTitle>
                                        </SheetHeader>

                                        <PersonForms />

                                        <SheetFooter className={`mt-8`}>
                                            <Button
                                                type="submit"
                                                onClick={() =>
                                                    dispatch(
                                                        personEditModeToggled()
                                                    )
                                                }
                                            >
                                                {t('done')}
                                            </Button>
                                        </SheetFooter>
                                    </SheetContent>
                                </SheetOverlay>
                            </Sheet>
                        )}
                        <div className={`flex-grow w-7/12`}>
                            <TreeRender />
                        </div>
                    </div>
                    <Alert />
                </div>
            </DoctorOnly>
        </>
    )
}

export default PersonComponent

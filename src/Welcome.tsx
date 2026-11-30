import { IntroPresentation } from '@/components/IntroPresentation.tsx'
import { Input } from '@/components/ui/input.tsx'
import { useState } from 'react'
import { Label } from '@/components/ui/label.tsx'
import { Button } from '@/components/ui/button.tsx'
import { useNavigate, useParams } from 'react-router'
import Alert from '@/components/Alert.tsx'
import { useDispatch } from 'react-redux'
import {
    errorsOccurred,
    familyIdChanged,
    importPedigreeData,
} from '@/features/tree/tree-slice.ts'
import { PatientOnly } from '@/components/conditional/PatientOnly.tsx'
import { DoctorOnly } from '@/components/conditional/DoctorOnly.tsx'
import { ValidationError } from '@/model/validation-error.ts'
import { AppMenu } from '@/components/AppMenu.tsx'
import { LanguageSwitcher } from '@/components/LanguageSwitcher.tsx'
import { Checkbox } from '@/components/ui/checkbox.tsx'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card.tsx'
import { useTranslation } from 'react-i18next'
import { useRemotePedigreeStorage } from '@/hooks/use-remote-pedigree-storage.ts'

const CASE_ID_MAX_LENGTH = 15
const CASE_ID_PATTERN = /^[A-Za-z0-9._~-]+$/

function Welcome() {
    const { fullIdParam } = useParams()
    const [caseId, setCaseId] = useState<string>(fullIdParam || '')
    const [disclaimerAccepted, setDisclaimerAccepted] = useState<boolean>(false)
    const [loading, setLoading] = useState<boolean>(false)
    const remoteStorage = useRemotePedigreeStorage()
    const { t } = useTranslation()

    const navigate = useNavigate()
    const dispatch = useDispatch()

    const start = async () => {
        if (!disclaimerAccepted || loading) {
            return
        }
        if (caseId === '') {
            dispatch(
                errorsOccurred({
                    error: t('case_id_empty'),
                } as ValidationError)
            )
            return
        }
        if (caseId.length > CASE_ID_MAX_LENGTH) {
            dispatch(
                errorsOccurred({
                    error: t('case_id_too_long', { max: CASE_ID_MAX_LENGTH }),
                } as ValidationError)
            )
            return
        }
        if (!CASE_ID_PATTERN.test(caseId)) {
            dispatch(
                errorsOccurred({
                    error: t('case_id_invalid'),
                } as ValidationError)
            )
            return
        }

        if (remoteStorage.canLoad) {
            setLoading(true)
            const result = await remoteStorage.load(caseId)
            setLoading(false)
            if (result.status === 'error') {
                return
            }
            if (result.status === 'found') {
                dispatch(importPedigreeData(result.data))
            }
        }

        dispatch(familyIdChanged(caseId))
        navigate(`${caseId}/person`)
    }

    const onKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
            start()
        }
    }

    return (
        <div className={`py-12 px-6 flex flex-col max-w-5xl m-auto`}>
            <PatientOnly>
                <div className={`flex justify-end mb-4`}>
                    <LanguageSwitcher />
                </div>
                <IntroPresentation />
                <p
                    className={`mt-12 text-center text-sm text-muted-foreground`}
                >
                    {t('disclaimer')}
                </p>
            </PatientOnly>
            <DoctorOnly>
                <div className={`flex justify-end`}>
                    <AppMenu />
                </div>
                <div className={`flex justify-center mt-12`}>
                    <Card className={`w-full max-w-md`}>
                        <CardHeader className={`items-center text-center`}>
                            <CardTitle>{t('app_title')}</CardTitle>
                            <CardDescription>
                                {t('doctor_version')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className={`flex flex-col gap-4`}>
                            <div className={`flex flex-col gap-2`}>
                                <Label>{t('case_id')}</Label>
                                <Input
                                    value={caseId}
                                    maxLength={CASE_ID_MAX_LENGTH}
                                    onChange={(event) =>
                                        setCaseId(event.target.value)
                                    }
                                    onKeyUp={onKeyPress}
                                />
                            </div>
                            <label
                                className={`flex items-start gap-2 text-sm text-muted-foreground cursor-pointer`}
                            >
                                <Checkbox
                                    className={`mt-0.5`}
                                    checked={disclaimerAccepted}
                                    onCheckedChange={(checked) =>
                                        setDisclaimerAccepted(checked === true)
                                    }
                                />
                                <span>{t('disclaimer')}</span>
                            </label>
                            <Button
                                onClick={start}
                                disabled={!disclaimerAccepted || loading}
                            >
                                {loading ? t('loading') : t('start')}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </DoctorOnly>
            <Alert />
        </div>
    )
}

export default Welcome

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
} from '@/features/tree/tree-slice.ts'
import { PatientOnly } from '@/components/conditional/PatientOnly.tsx'
import { DoctorOnly } from '@/components/conditional/DoctorOnly.tsx'
import { ValidationError } from '@/model/validation-error.ts'
import { AppMenu } from '@/components/AppMenu.tsx'

const CASE_ID_MAX_LENGTH = 15
const CASE_ID_PATTERN = /^[A-Za-z0-9._~-]+$/

function Welcome() {
    const { fullIdParam } = useParams()
    const [caseId, setCaseId] = useState<string>(fullIdParam || '')

    const navigate = useNavigate()
    const dispatch = useDispatch()

    const start = async () => {
        if (caseId === '') {
            dispatch(
                errorsOccurred({
                    error: 'Fall ID kann nicht leer sein.',
                } as ValidationError)
            )
            return
        }
        if (caseId.length > CASE_ID_MAX_LENGTH) {
            dispatch(
                errorsOccurred({
                    error: `Fall ID darf höchstens ${CASE_ID_MAX_LENGTH} Zeichen lang sein.`,
                } as ValidationError)
            )
            return
        }
        if (!CASE_ID_PATTERN.test(caseId)) {
            dispatch(
                errorsOccurred({
                    error: 'Fall ID darf nur Buchstaben, Ziffern und die Zeichen - . _ ~ enthalten.',
                } as ValidationError)
            )
            return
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
                <IntroPresentation />
            </PatientOnly>
            <DoctorOnly>
                <div className={`flex justify-end`}>
                    <AppMenu />
                </div>
                <div className={`flex flex-col gap-3 items-center`}>
                    <div className={`flex flex-col gap-3 mb-12 items-center`}>
                        <h1 className={`text-2xl`}>Stammbaum Formular</h1>
                        <h2 className={`text-xl`}>Arzt Version</h2>
                    </div>
                    <div className={`flex flex-col gap-3 max-w-2xl`}>
                        <Label>Fall ID</Label>
                        <Input
                            value={caseId}
                            maxLength={CASE_ID_MAX_LENGTH}
                            onChange={(event) => setCaseId(event.target.value)}
                            onKeyUp={onKeyPress}
                        />
                        <Button onClick={start}>Starten</Button>
                    </div>
                </div>
            </DoctorOnly>
            <Alert />
        </div>
    )
}

export default Welcome

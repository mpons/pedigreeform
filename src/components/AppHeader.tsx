import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { AppMenu } from '@/components/AppMenu.tsx'
import { useTranslation } from 'react-i18next'
import { Eye, House } from 'lucide-react'
import { PatientOnly } from '@/components/conditional/PatientOnly.tsx'
import { RootState } from '@/store/store.ts'
import { useSelector } from 'react-redux'
import { useAppVersion } from '@/hooks/use-app-version.ts'

function AppHeader({ title }: { title: string }) {
    const { t } = useTranslation()
    const { fullId } = useParams()
    const isFullView = useSelector((state: RootState) => state.ui.isFullView)
    const isAppVersion = useAppVersion()
    const isDoctorVersion = isAppVersion('doctor')
    return (
        <>
            <div className={`w-full flex justify-between mb-6`}>
                {!isFullView && !isDoctorVersion && (
                    <Link to={`/${fullId}/person`}>
                        <Button variant="outline" className={`rounded-full`}>
                            <House /> {t('me')}
                        </Button>
                    </Link>
                )}
                {(isFullView || isDoctorVersion) && <div></div>}
                <div className={`flex gap-3`}>
                    <PatientOnly>
                        <Link to={`/${fullId}/view`} className={`mr-16`}>
                            <Button
                                variant="outline"
                                size="icon"
                                className={`rounded-full`}
                            >
                                <Eye />
                            </Button>
                        </Link>
                    </PatientOnly>
                    <AppMenu />
                </div>
            </div>
            <PatientOnly>
                <div className={`flex flex-col items-center mt-4 mb-6`}>
                    <h1 className={`text-3xl font-bold`}>{title}</h1>
                </div>
            </PatientOnly>
        </>
    )
}

export default AppHeader

import { useSelector } from 'react-redux'
import { selectCurrentPerson } from '@/features/tree/tree-slice.ts'
import AppHeader from './AppHeader'
import { BreadCrumbs } from '@/components/BreadCrumbs.tsx'
import { RootState } from '@/store/store.ts'
import { useAppVersion } from '@/hooks/use-app-version.ts'

function PersonHeader() {
    const currentPerson = useSelector(selectCurrentPerson)
    const isFullView = useSelector((state: RootState) => state.ui.isFullView)
    const isAppVersion = useAppVersion()
    const isDoctorVersion = isAppVersion('doctor')
    return (
        currentPerson && (
            <>
                <AppHeader title={currentPerson.name || currentPerson.id} />
                {!isFullView && !isDoctorVersion && <BreadCrumbs />}
            </>
        )
    )
}

export default PersonHeader

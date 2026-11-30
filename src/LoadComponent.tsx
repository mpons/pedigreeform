import { useEffect, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { Navigate, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
    familyIdChanged,
    importPedigreeData,
} from '@/features/tree/tree-slice.ts'
import { useRemotePedigreeStorage } from '@/hooks/use-remote-pedigree-storage.ts'
import Alert from '@/components/Alert.tsx'

/**
 * Deep link `/<caseId>/load`: fetches the case from the remote storage and
 * opens it. Lets a host application link straight to an existing pedigree.
 */
function LoadComponent() {
    const { fullIdParam } = useParams()
    const remoteStorage = useRemotePedigreeStorage()
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const { t } = useTranslation()
    const [status, setStatus] = useState<'loading' | 'not-found' | 'error'>(
        'loading'
    )
    // StrictMode runs effects twice in development, load only once.
    const started = useRef(false)

    useEffect(() => {
        if (!fullIdParam || !remoteStorage.canLoad || started.current) {
            return
        }
        started.current = true
        remoteStorage.load(fullIdParam).then((result) => {
            if (result.status !== 'found') {
                setStatus(result.status)
                return
            }
            dispatch(importPedigreeData(result.data))
            dispatch(familyIdChanged(fullIdParam))
            navigate(`/${fullIdParam}/person`, { replace: true })
        })
    }, [fullIdParam, remoteStorage, dispatch, navigate])

    if (!fullIdParam || !remoteStorage.canLoad) {
        return <Navigate to="/" replace />
    }

    return (
        <div className={`py-12 px-6 flex justify-center text-muted-foreground`}>
            {status === 'loading' && t('loading')}
            {status === 'not-found' && t('ped_file_not_found')}
            <Alert />
        </div>
    )
}

export default LoadComponent

import { Toaster } from '@/components/ui/toaster.tsx'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '@/store/store.ts'
import { useEffect } from 'react'
import { useToast } from '@/hooks/use-toast'
import { ToastAction } from './ui/toast'
import { clearError } from '@/features/tree/tree-slice.ts'
import { useNavigate, useParams } from 'react-router'

export default function Alert() {
    const { toast } = useToast()
    const { fullId } = useParams()
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const error = useSelector((state: RootState) => state.tree.error)
    const errorLevel = useSelector((state: RootState) => state.tree.errorLevel)
    const errorPerson = useSelector(
        (state: RootState) => state.tree.errorPerson
    )
    useEffect(() => {
        if (!error) {
            return
        }
        toast({
            title: errorLevel === 'error' ? 'Error' : 'Warning',
            description: error,
            variant: errorLevel === 'error' ? 'destructive' : 'default',
            action: (
                <ToastAction
                    altText={'ok'}
                    onClick={() => dispatch(clearError())}
                >
                    Ok
                </ToastAction>
            ),
        })

        if (!fullId) {
            // No tree loaded yet (e.g. welcome page): stay on the current page
            return
        }

        if (errorPerson) {
            navigate(`/${fullId}/person/${errorPerson.id}`)
        } else {
            navigate(`/${fullId}/person`)
        }
    }, [dispatch, toast, error, errorLevel])
    return (
        <Toaster
            onClose={() => {
                dispatch(clearError())
            }}
        />
    )
}

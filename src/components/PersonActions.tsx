import { useDispatch, useSelector } from 'react-redux'
import {
    deleteCurrentPerson,
    selectCurrentPerson,
} from '@/features/tree/tree-slice.ts'
import { Button } from '@/components/ui/button.tsx'
import { useTranslation } from 'react-i18next'
import { Trash2 } from 'lucide-react'
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog.tsx'
import { useNavigate, useParams } from 'react-router'

function PersonActions() {
    const { t } = useTranslation()
    const { fullId } = useParams()
    const navigate = useNavigate()

    const currentPerson = useSelector(selectCurrentPerson)

    const dispatch = useDispatch()

    const triggerDelete = () => {
        dispatch(deleteCurrentPerson())
        navigate(`/${fullId}/person`)
    }

    return (
        currentPerson &&
        !currentPerson.isMe && (
            <>
                <div>
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant={'destructive'}>
                                <Trash2 /> {t('delete_person')}
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>
                                    {t('delete_person_confirm_title')}
                                </DialogTitle>
                                <DialogDescription>
                                    {t('delete_person_confirm_description')}
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className={`gap-3`}>
                                <DialogClose asChild>
                                    <Button variant={'outline'}>
                                        {t('cancel')}
                                    </Button>
                                </DialogClose>
                                <Button
                                    type="submit"
                                    onClick={() => triggerDelete()}
                                >
                                    {t('ok')}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </>
        )
    )
}

export default PersonActions

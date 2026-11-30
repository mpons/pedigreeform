import { Button } from '@/components/ui/button.tsx'
import { ChangeEvent, ComponentProps, useRef } from 'react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { useDispatch, useSelector } from 'react-redux'
import {
    errorsOccurred,
    importBoadiceaData,
    importCanRiskData,
    importPedigreeData,
    reset,
    selectIsDefaultTree,
    selectMembers,
} from '@/features/tree/tree-slice.ts'
import { useCanRiskExport } from '@/hooks/use-can-risk-export.ts'
import { useDownloadStringAsFile } from '@/hooks/use-download-string-as-file.ts'
import { FileText, Languages, Menu, Save, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import { useAppVersion } from '@/hooks/use-app-version.ts'
import { usePedigreeJsExport } from '@/hooks/use-pedigreejs-export.ts'
import { ValidationError } from '@/model/validation-error.ts'
import { useBoadiceaExport } from '@/hooks/use-boadicea-export.ts'
import { useRemotePedigreeStorage } from '@/hooks/use-remote-pedigree-storage.ts'

export function AppMenu({ ...props }: ComponentProps<'button'>) {
    const { t, i18n } = useTranslation()
    const canRiskFileInputRef = useRef<HTMLInputElement>(null)
    const boadiceaFileInputRef = useRef<HTMLInputElement>(null)
    const pedigreeFileInputRef = useRef<HTMLInputElement>(null)
    const { fullId } = useParams()
    const isAppVersion = useAppVersion()
    const isDoctorVersion = isAppVersion('doctor')
    const members = useSelector(selectMembers)
    const isDefaultTree = useSelector(selectIsDefaultTree)
    const canRiskExport = useCanRiskExport(members, fullId)
    const boadiceaExport = useBoadiceaExport(members, fullId)
    const pedigreeJsExport = usePedigreeJsExport(members, fullId)
    const downloadCanriskFile = useDownloadStringAsFile(
        `${fullId}.canrisk`,
        'txt'
    )
    const downloadBoadiceaFile = useDownloadStringAsFile(`${fullId}.txt`, 'txt')
    const downloadPedigreeJsFile = useDownloadStringAsFile(
        `${fullId}.ped`,
        'txt'
    )
    const remoteStorage = useRemotePedigreeStorage()

    const dispatch = useDispatch()
    const navigate = useNavigate()

    const triggerCanRiskExport = () => {
        try {
            downloadCanriskFile(canRiskExport(false))
        } catch (e: unknown) {
            dispatch(errorsOccurred(e as ValidationError))
        }
    }

    const triggerBoadiceaExport = () => {
        try {
            downloadBoadiceaFile(boadiceaExport(false))
        } catch (e: unknown) {
            dispatch(errorsOccurred(e as ValidationError))
        }
    }

    const triggerPedigreeExport = () => {
        try {
            canRiskExport(false)
            const pedigreeObject = pedigreeJsExport()
            downloadPedigreeJsFile(JSON.stringify(pedigreeObject))
        } catch (e: unknown) {
            dispatch(errorsOccurred(e as ValidationError))
        }
    }

    const triggerRemoteSave = () => {
        if (!fullId) {
            return
        }
        try {
            remoteStorage.save(fullId, pedigreeJsExport())
        } catch (e: unknown) {
            dispatch(errorsOccurred(e as ValidationError))
        }
    }

    const triggerChangeLanguage = (language: string) => {
        i18n.changeLanguage(language)
    }

    const triggerFullReset = () => {
        dispatch(reset())
        navigate(`/${fullId}/person`)
    }

    const triggerCanRiskImport = () => {
        if (canRiskFileInputRef && canRiskFileInputRef.current) {
            canRiskFileInputRef.current.click()
        }
    }

    const triggerBoadiceaImport = () => {
        if (boadiceaFileInputRef && boadiceaFileInputRef.current) {
            boadiceaFileInputRef.current.click()
        }
    }

    const triggerPedigreeImport = () => {
        if (pedigreeFileInputRef && pedigreeFileInputRef.current) {
            pedigreeFileInputRef.current.click()
        }
    }

    const handleCanRiskFileChange = async (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0]
        if (!file) {
            return
        }
        try {
            const fileContent = await (
                await fetch(URL.createObjectURL(file))
            ).text()
            dispatch(importCanRiskData(fileContent))
        } catch (error) {
            dispatch(errorsOccurred(error as ValidationError))
        }
    }

    const handleBoadiceaFileChange = async (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0]
        if (!file) {
            return
        }
        try {
            const fileContent = await (
                await fetch(URL.createObjectURL(file))
            ).text()
            dispatch(importBoadiceaData(fileContent))
        } catch (error) {
            dispatch(errorsOccurred(error as ValidationError))
        }
    }

    const handlePedigreeFileChange = async (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0]
        if (!file) {
            return
        }
        try {
            const fileContent = await (
                await fetch(URL.createObjectURL(file))
            ).text()
            dispatch(importPedigreeData(JSON.parse(fileContent)))
        } catch (error) {
            dispatch(errorsOccurred(error as ValidationError))
        }
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="icon"
                    className={`rounded-full fixed shadow-lg right-8`}
                    {...props}
                >
                    <Menu />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
                {remoteStorage.canSave && fullId && (
                    <>
                        <DropdownMenuGroup>
                            <DropdownMenuItem
                                onClick={() => triggerRemoteSave()}
                            >
                                <Save className={`h-4 w-4`} />{' '}
                                <span>{t('save')}</span>
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                    </>
                )}
                {isDoctorVersion && (
                    <>
                        <DropdownMenuLabel className={`flex gap-2`}>
                            <FileText className={`h-4 w-4`} /> {t('export')}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuItem
                                onClick={() => triggerCanRiskExport()}
                            >
                                <span>CanRisk export</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => triggerBoadiceaExport()}
                            >
                                <span>BOADICEA export</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => triggerPedigreeExport()}
                            >
                                <span>Full Pedigree export</span>
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                    </>
                )}
                {isDoctorVersion && isDefaultTree && (
                    <>
                        <DropdownMenuLabel className={`flex gap-2`}>
                            <FileText className={`h-4 w-4`} /> {t('import')}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuItem
                                onClick={() => triggerCanRiskImport()}
                            >
                                <span>{t('import_canrisk')}</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => triggerBoadiceaImport()}
                            >
                                <span>{t('import_boadicea')}</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => triggerPedigreeImport()}
                            >
                                <span>{t('import_pedigree')}</span>
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                    </>
                )}
                <DropdownMenuLabel className={`flex gap-2`}>
                    <Languages className={`h-4 w-4`} /> {t('languages')}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuItem
                        onClick={() => triggerChangeLanguage('en')}
                    >
                        <span>{t('english')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={() => triggerChangeLanguage('de')}
                    >
                        <span>{t('german')}</span>
                    </DropdownMenuItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => triggerFullReset()}>
                        <Trash2 className={`h-4 w-4`} />{' '}
                        <span>{t('restart')}</span>
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
            <input
                type="file"
                style={{ display: 'none' }}
                ref={canRiskFileInputRef}
                onChange={handleCanRiskFileChange}
            />
            <input
                type="file"
                style={{ display: 'none' }}
                ref={boadiceaFileInputRef}
                onChange={handleBoadiceaFileChange}
            />
            <input
                type="file"
                style={{ display: 'none' }}
                ref={pedigreeFileInputRef}
                onChange={handlePedigreeFileChange}
            />
        </DropdownMenu>
    )
}

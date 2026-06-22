import {
    errorsOccurred,
    personSelected,
    selectMembers,
} from '@/features/tree/tree-slice.ts'
import { usePedigreeJsExport } from '@/hooks/use-pedigreejs-export.ts'
import {
    useDownloadTreeViewAsPdf,
    useDownloadTreeViewAsImage,
    useDownloadTreeViewAsSVG,
} from '@/hooks/use-download-svg-as-pdf.ts'
import pedigree, { type Options } from 'pedigreejs-render'
import { DoctorOnly } from '@/components/conditional/DoctorOnly.tsx'
import { Button } from '@/components/ui/button.tsx'
import Alert from '@/components/Alert.tsx'
import { useNavigate, useParams } from 'react-router'
import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Download, Minus, Plus, Image } from 'lucide-react'
import { ValidationError } from '@/model/validation-error.ts'
import { Switch } from '@/components/ui/switch.tsx'
import { t } from 'i18next'
import { RootState } from '@/store/store.ts'
import {
    fullViewToggled,
    personEditModeToggled,
} from '@/features/ui/ui-slice.ts'
import { If } from '@/components/conditional/If.tsx'

export function TreeRender() {
    const navigate = useNavigate()
    const { fullId } = useParams()
    const treeViewRef = useRef<HTMLDivElement>(null)
    const dispatch = useDispatch()
    const members = useSelector(selectMembers)

    const [isAlternativeRendering, setIsAlternativeRendering] =
        useState<boolean>(false)
    const [horizontalSpacing, setHorizontalSpacing] = useState<number>(1)
    const [verticalSpacing, setVerticalSpacing] = useState<number>(1)

    const pedigreeJsExport = usePedigreeJsExport(members, fullId)
    let svgElement = treeViewRef.current?.querySelector('svg')
    const pdfDownload = useDownloadTreeViewAsPdf()
    const imageDownload = useDownloadTreeViewAsImage()
    const svgDownload = useDownloadTreeViewAsSVG()
    const isFullView = useSelector((state: RootState) => state.ui.isFullView)

    let pedigreeJsData: ReturnType<typeof pedigreeJsExport> | undefined =
        undefined
    const error: ValidationError | undefined = undefined

    const onEditCallback = (personId: string) => {
        console.log('onEdit', personId)
        dispatch(personSelected(personId))
        dispatch(personEditModeToggled())
        //navigate(`/${fullId}/person/${personId}`)
    }

    const getWidth = (): number => {
        return document.querySelector('#outerContainer')?.clientWidth || 700
    }

    const getHeight = (): number => {
        return isFullView ? window.innerHeight - 196 : (getWidth() * 2) / 3
    }

    const options: Options = {
        hostElementId: 'pedigreejs',
        width: getWidth(),
        height: getHeight(),
        symbol_size: 20,
        font_family: 'arial',
        font_weight: 400,
        background: 'white',
        hasBorder: false,
        symbolStrokeWidth: 4,
        symbolStrokeColor: '#000000',
        horizontalSpacingFactor: horizontalSpacing,
        verticalSpacingFactor: verticalSpacing,
        displayType: isAlternativeRendering ? 'base' : 'distance',
        highlightSelected: true,
        zoomIn: 0.5,
        zoomOut: 1.5,
        zoomSrc: ['button', 'wheel'],
        labels: [
            'stillbirth',
            ['age', 'yob'],
            'alleles',
            [
                'brca1_gene_test',
                'brca2_gene_test',
                'palb2_gene_test',
                'chek2_gene_test',
                'atm_gene_test',
            ],
            [
                'bard1_gene_test',
                'rad51d_gene_test',
                'rad51c_gene_test',
                'brip1_gene_test',
                'hoxb13_gene_test',
            ],
            [
                'er_bc_pathology',
                'pr_bc_pathology',
                'her2_bc_pathology',
                'ck14_bc_pathology',
                'ck56_bc_pathology',
            ],
        ],
        diseases: [
            { type: 'breast_cancer', colour: '#0000FF', display_name: 'BC' },
            {
                type: 'dcis_cancer',
                colour: '#00ddff',
                display_name: 'DCIS',
            },
            { type: 'breast_cancer2', colour: '#0000FF', display_name: 'BC2' },
            { type: 'ovarian_cancer', colour: '#00FF00', display_name: 'OC' },
            {
                type: 'pancreatic_cancer',
                colour: '#eedd00',
                display_name: 'PANC',
            },
            {
                type: 'prostate_cancer',
                colour: '#a54342',
                display_name: 'PROC',
            },
            { type: 'other_cancer', colour: '#aa0088' },
        ],
        DEBUG: false,
        nodeClick: (node) => onEditCallback(node.name),
    }

    useEffect(() => {
        if (error) {
            dispatch(errorsOccurred(error))
            navigate(`/${fullId}/person`)
        }
    }, [error])

    useEffect(() => {
        try {
            pedigreeJsData = pedigreeJsExport()
        } catch (e: unknown) {
            dispatch(errorsOccurred(e as ValidationError))
        }

        options.width = getWidth()
        options.height = getHeight()
        options.dataset = pedigree.processPed(pedigreeJsData)
        pedigree.rebuild(options)
        svgElement = treeViewRef.current?.querySelector('svg')
        pedigree.zoomToSelected(options)
    }, [
        treeViewRef,
        isAlternativeRendering,
        horizontalSpacing,
        verticalSpacing,
        isFullView,
    ])

    useEffect(() => {
        //if (members) {
        try {
            pedigreeJsData = pedigreeJsExport()
        } catch (e: unknown) {
            dispatch(errorsOccurred(e as ValidationError))
        }

        options.width = getWidth()
        options.height = getHeight()
        options.dataset = pedigree.processPed(pedigreeJsData)
        pedigree.rebuild(options)
        svgElement = treeViewRef.current?.querySelector('svg')
        pedigree.zoomToSelected(options)
        //}
    }, [members])

    const triggerPdfDownload = () => {
        const printOptions = {
            ...options,
            hasBorder: false,
            symbolStrokeWidth: 6,
        } as Options
        try {
            pedigreeJsData = pedigreeJsExport()
        } catch (e: unknown) {
            dispatch(errorsOccurred(e as ValidationError))
        }

        printOptions.width = getWidth()
        printOptions.height = getHeight()
        printOptions.dataset = pedigree.processPed(pedigreeJsData)
        pedigree.rebuild(printOptions)
        svgElement = treeViewRef.current?.querySelector('svg')
        pedigree.scaleToFit(printOptions, true)

        const dimensions = pedigree.getDimensions(printOptions)
        console.log('dimensions', dimensions)
        const multiPage = dimensions.width > 2400
        pdfDownload(svgElement, fullId, multiPage)
    }

    const triggerImageDownload = () => {
        pedigree.scaleToFit(options, false)
        imageDownload(svgElement, fullId)
    }

    const triggerSVGDownload = () => {
        pedigree.scaleToFit(options, false)
        svgDownload(svgElement, fullId)
    }

    const toggleFullView = () => {
        dispatch(fullViewToggled())
    }

    return (
        <div className={`w-full`} id={`outerContainer`}>
            <div className={`flex gap-6`}>
                <div className={`flex items-center gap-3`}>
                    <Switch
                        checked={isAlternativeRendering}
                        onCheckedChange={() =>
                            setIsAlternativeRendering(!isAlternativeRendering)
                        }
                    ></Switch>
                    <span>{t('alternative_rendering')}</span>
                </div>
                <div className="flex items-center gap-2">
                    <span>{t('horizontal_spacing')}:</span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                            setHorizontalSpacing(
                                (prev) =>
                                    Math.round(Math.max(1, prev - 0.1) * 1000) /
                                    1000
                            )
                        }
                        className="h-8 w-8 p-0"
                    >
                        <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-8 text-center">{horizontalSpacing}</span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                            setHorizontalSpacing(
                                (prev) =>
                                    Math.round(Math.max(1, prev + 0.1) * 1000) /
                                    1000
                            )
                        }
                        className="h-8 w-8 p-0"
                    >
                        <Plus className="h-4 w-4" />
                    </Button>
                </div>

                <div className="flex items-center gap-2">
                    <span>{t('vertical_spacing')}:</span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                            setVerticalSpacing((prev) =>
                                Math.max(1, prev - 0.5)
                            )
                        }
                        className="h-8 w-8 p-0"
                    >
                        <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-8 text-center">{verticalSpacing}</span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setVerticalSpacing((prev) => prev + 0.5)}
                        className="h-8 w-8 p-0"
                    >
                        <Plus className="h-4 w-4" />
                    </Button>
                </div>
                <div className="flex items-center gap-2">
                    <Switch
                        checked={isFullView}
                        onCheckedChange={() => toggleFullView()}
                    ></Switch>
                    <span>{t('full_view')}</span>
                </div>
            </div>
            <div
                className={`mt-3 border rounded-lg`}
                key="tree"
                id="pedigreejs"
                ref={treeViewRef}
            ></div>
            <If c={true}>
                <DoctorOnly>
                    <div className={`flex gap-3`}>
                        <Button
                            className={`mt-6`}
                            onClick={() => {
                                triggerPdfDownload()
                            }}
                        >
                            <Download className={`h-4 w-4`} /> PDF Download
                        </Button>
                        <Button
                            className={`mt-6 hidden`}
                            onClick={() => {
                                triggerImageDownload()
                            }}
                        >
                            <Image className={`h-4 w-4`} /> Image Download
                        </Button>
                        <Button
                            className={`mt-6 hidden`}
                            onClick={() => {
                                triggerSVGDownload()
                            }}
                        >
                            <Download className={`h-4 w-4`} /> SVG Download
                        </Button>
                    </div>
                </DoctorOnly>
            </If>
            <Alert />
        </div>
    )
}

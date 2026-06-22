import { useDispatch, useSelector } from 'react-redux'
import {
    errorsOccurred,
    personSelected,
    selectMembers,
} from '@/features/tree/tree-slice.ts'
import Alert from '@/components/Alert.tsx'
import AppHeader from '@/components/AppHeader.tsx'
import { useTranslation } from 'react-i18next'
import { useCanRiskExport } from '@/hooks/use-can-risk-export.ts'
import pedigree, { type Options } from 'pedigreejs-render'
import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { usePedigreeJsExport } from '@/hooks/use-pedigreejs-export.ts'
import { useDownloadTreeViewAsPdf } from '@/hooks/use-download-svg-as-pdf.ts'
import { Button } from '@/components/ui/button.tsx'
import { Download } from 'lucide-react'
import { DoctorOnly } from '@/components/conditional/DoctorOnly.tsx'
import { ValidationError } from '@/model/validation-error.ts'
import { Switch } from '@/components/ui/switch.tsx'

function TreeViewComponent() {
    const { t } = useTranslation()
    const { fullId } = useParams()
    const treeViewRef = useRef<HTMLDivElement>(null)
    const dispatch = useDispatch()
    const members = useSelector(selectMembers)
    const [isAlternativeRendering, setIsAlternativeRendering] =
        useState<boolean>(false)
    const canRiskExport = useCanRiskExport(members)
    const pedigreeJsExport = usePedigreeJsExport(members, fullId)
    let svgElement = treeViewRef.current?.querySelector('svg')
    const pdfDownload = useDownloadTreeViewAsPdf()

    let canRiskData: string | undefined = undefined
    let error: ValidationError | undefined = undefined
    try {
        canRiskData = canRiskExport()
    } catch (e: unknown) {
        error = e as ValidationError
        dispatch(errorsOccurred(error))
    }

    const onEditCallback = (personId: string) => {
        dispatch(personSelected(personId))
    }

    const options: Options = {
        hostElementId: 'pedigreejs',
        width: 700,
        height: 500,
        symbol_size: 30,
        font_size: '.75em',
        horizontalSpacingFactor: 1.8,
        displayType: isAlternativeRendering ? 'distance' : 'base',
        highlightSelected: true,
        zoomIn: 0.5,
        zoomOut: 1.5,
        zoomSrc: ['button'],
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
            { type: 'breast_cancer', colour: '#F68F35' },
            { type: 'breast_cancer2', colour: 'pink' },
            { type: 'ovarian_cancer', colour: '#4DAA4D' },
            { type: 'pancreatic_cancer', colour: '#4289BA' },
            { type: 'prostate_cancer', colour: '#D5494A' },
            { type: 'other_cancer', colour: '#dd0055' },
        ],
        DEBUG: false,
        nodeClick: (node) => onEditCallback(node.name),
    }

    useEffect(() => {
        if (error) {
            dispatch(errorsOccurred(error))
        }
    }, [error])

    useEffect(() => {
        if (canRiskData) {
            options.width =
                (document.querySelector('#outerContainer')?.clientWidth ||
                    700) - 50
            //options.height = options.width * (2 / 3)
            options.dataset = pedigree.processPed(pedigreeJsExport())
            pedigree.rebuild(options)
            svgElement = treeViewRef.current?.querySelector('svg')
        }
    }, [canRiskData, treeViewRef, isAlternativeRendering])

    const triggerPdfDownload = () => {
        canRiskExport(true)
        pedigree.scaleToFit(options)
        pdfDownload(svgElement, fullId)
    }

    return (
        <div
            id="outerContainer"
            className={`py-12 px-6 flex flex-col max-w-5xl h-screen m-auto`}
        >
            <AppHeader title={t('tree_view_title')} />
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
                <div id="pedigree_history" className="p-2"></div>
            </div>
            <div key="tree" id="pedigreejs" ref={treeViewRef}></div>
            <DoctorOnly>
                <Button
                    className={`mt-6`}
                    onClick={() => {
                        triggerPdfDownload()
                    }}
                >
                    <Download className={`h-4 w-4`} /> PDF Download
                </Button>
            </DoctorOnly>
            <Alert />
        </div>
    )
}

export default TreeViewComponent

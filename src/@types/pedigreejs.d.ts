declare module 'PedigreeJsTypes' {
    interface DiseaseSetting {
        type: string
        colour: string
        display_name?: string
    }

    // Rendering options now come from the `Options` type exported by the
    // `pedigreejs-render` package; the components import it directly. Only the
    // app's internal data model types live here.

    interface PedigreeDatasetNode {
        children?: string[]
        famid: string
        id?: number
        name: string
        parent_node?: PedigreeDatasetNode[]
        sex: 'M' | 'F' | 'U'
        top_level?: boolean
        display_name: string
        proband: boolean
        noparents?: boolean
        father?: string
        mother?: string
        mztwin?: string
        status: '1' | '0' // isDead
        deathYear?: number
        age?: number
        yob?: number
        height?: number
        weight?: number
        menarche?: number
        breast_cancer_diagnosis_age?: number
        dcis_cancer_diagnosis_age?: number
        breast_cancer2_diagnosis_age?: number
        ovarian_cancer_diagnosis_age?: number
        prostate_cancer_diagnosis_age?: number
        pancreatic_cancer_diagnosis_age?: number
        other_cancer_diagnosis_age?: string
        ashkenazi: boolean
        brca1_gene_test?: PedigreeGeneTestsResults
        brca2_gene_test?: PedigreeGeneTestsResults
        palb2_gene_test?: PedigreeGeneTestsResults
        atm_gene_test?: PedigreeGeneTestsResults
        chek2_gene_test?: PedigreeGeneTestsResults
        bard1_gene_test?: PedigreeGeneTestsResults
        rad51d_gene_test?: PedigreeGeneTestsResults
        rad51c_gene_test?: PedigreeGeneTestsResults
        brip1_gene_test?: PedigreeGeneTestsResults
        er_bc_pathology?: string
        pr_bc_pathology?: string
        her2_bc_pathology?: string
        ck14_bc_pathology?: string
        ck56_bc_pathology?: string
        notes?: string
        other_cancer_name?: string
        isUiSelected?: boolean
        uiOffsetX?: number
    }

    interface PedigreeGeneTestsResults {
        type: string
        result: 'P' | 'N'
    }

    type PedigreePathologies =
        | 'er_bc_pathology'
        | 'pr_bc_pathology'
        | 'her2_bc_pathology'
        | 'ck14_bc_pathology'
        | 'ck56_bc_pathology'
}

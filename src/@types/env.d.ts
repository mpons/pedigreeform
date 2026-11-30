/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_APP_VERSION: 'patient' | 'doctor'
    readonly VITE_PEDIGREE_LOAD_URL?: string
    readonly VITE_PEDIGREE_LOAD_METHOD?: string
    readonly VITE_PEDIGREE_SAVE_URL?: string
    readonly VITE_PEDIGREE_SAVE_METHOD?: string
    readonly VITE_PEDIGREE_API_HEADERS?: string
    readonly VITE_PEDIGREE_API_WITH_CREDENTIALS?: string
    readonly VITE_PEDIGREE_PAYLOAD_KEY?: string
    readonly VITE_PEDIGREE_PAYLOAD_STRINGIFY?: string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}

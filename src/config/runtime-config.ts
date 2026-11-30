/**
 * Optional configuration provided at runtime by a page embedding the form:
 * set `window.pedigreeFormConfig` before the form's script is loaded.
 *
 * Every value overrides the matching build-time variable (see `.env`), so one
 * build (e.g. a release archive) can be deployed in different places without
 * being rebuilt.
 */
export interface RuntimeConfig {
    /** Path the form is served under, e.g. `/pedigree/` (router basename). */
    basePath?: string
    /** Overrides VITE_APP_VERSION. */
    appVersion?: 'patient' | 'doctor'
    /** Overrides VITE_PEDIGREE_LOAD_URL, an empty string disables loading. */
    loadUrl?: string
    loadMethod?: string
    /** Overrides VITE_PEDIGREE_SAVE_URL, an empty string disables saving. */
    saveUrl?: string
    saveMethod?: string
    headers?: Record<string, string>
    withCredentials?: boolean
    payloadKey?: string
    payloadStringify?: boolean
}

declare global {
    interface Window {
        pedigreeFormConfig?: RuntimeConfig
    }
}

export const runtimeConfig: RuntimeConfig = window.pedigreeFormConfig ?? {}

const resolveBasePath = (): string => {
    if (runtimeConfig.basePath) {
        return runtimeConfig.basePath
    }
    const base = import.meta.env.BASE_URL
    if (base.startsWith('/')) {
        return base
    }
    // Relative build (`--base ./`): the bundle lives in `<form root>/assets/`.
    return new URL('../', import.meta.url).pathname
}

export const basePath = resolveBasePath()

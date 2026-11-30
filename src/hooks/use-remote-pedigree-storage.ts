import axios from 'axios'
import { PedigreeDatasetNode } from 'PedigreeJsTypes'
import { useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { errorsOccurred } from '@/features/tree/tree-slice.ts'
import { useToast } from '@/hooks/use-toast.ts'
import {
    EndpointConfig,
    remoteStorageConfig as config,
    resolvePlaceholders,
} from '@/config/remote-storage.ts'

export type LoadResult =
    | { status: 'found'; data: PedigreeDatasetNode[] }
    | { status: 'not-found' }
    | { status: 'error' }

export interface RemotePedigreeStorage {
    canLoad: boolean
    canSave: boolean
    /** Errors are reported to the user, the caller only gets the outcome. */
    load: (caseId: string) => Promise<LoadResult>
    /** Errors are reported to the user, resolves to true on success. */
    save: (caseId: string, data: PedigreeDatasetNode[]) => Promise<boolean>
}

const buildRequest = (endpoint: EndpointConfig, caseId: string) => {
    const url = resolvePlaceholders(
        endpoint.url,
        { caseId },
        encodeURIComponent
    )
    if (url === undefined) {
        throw new Error(`Could not resolve the placeholders of ${endpoint.url}`)
    }

    // A header whose placeholders cannot be resolved is left out.
    const headers: Record<string, string> = {}
    for (const [name, template] of Object.entries(config.headers)) {
        const value = resolvePlaceholders(template, { caseId })
        if (value !== undefined) {
            headers[name] = value
        }
    }

    return {
        url,
        method: endpoint.method,
        headers,
        withCredentials: config.withCredentials,
    }
}

const extractPedigree = (body: unknown): PedigreeDatasetNode[] | undefined => {
    let payload =
        config.payloadKey && body && typeof body === 'object'
            ? (body as Record<string, unknown>)[config.payloadKey]
            : body
    if (typeof payload === 'string') {
        payload = payload.trim() ? JSON.parse(payload) : undefined
    }
    if (payload === undefined || payload === null) {
        return undefined
    }
    if (!Array.isArray(payload)) {
        throw new Error('The server response does not contain a pedigree')
    }
    return payload as PedigreeDatasetNode[]
}

const buildPayload = (data: PedigreeDatasetNode[]): unknown => {
    const value = config.payloadStringify ? JSON.stringify(data) : data
    return config.payloadKey ? { [config.payloadKey]: value } : value
}

export const useRemotePedigreeStorage = (): RemotePedigreeStorage => {
    const dispatch = useDispatch()
    const { t } = useTranslation()
    const { toast } = useToast()

    const reportError = (error: unknown, fallbackKey: string) => {
        console.error(error)
        let message = t(fallbackKey)
        if (axios.isAxiosError(error)) {
            const serverError = error.response?.data?.error
            if (typeof serverError === 'string') {
                message = t(serverError)
            } else if (
                error.response?.status === 401 ||
                error.response?.status === 403
            ) {
                message = t('error_forbidden')
            }
        }
        dispatch(errorsOccurred({ error: message, person: undefined }))
    }

    return {
        canLoad: !!config.load,
        canSave: !!config.save,

        load: async (caseId) => {
            if (!config.load) {
                return { status: 'not-found' }
            }
            try {
                const response = await axios({
                    ...buildRequest(config.load, caseId),
                    responseType: 'json',
                })
                const data = extractPedigree(response.data)
                return data
                    ? { status: 'found', data }
                    : { status: 'not-found' }
            } catch (error) {
                if (
                    axios.isAxiosError(error) &&
                    error.response?.status === 404
                ) {
                    return { status: 'not-found' }
                }
                reportError(error, 'error_loading_data')
                return { status: 'error' }
            }
        },

        save: async (caseId, data) => {
            if (!config.save) {
                return false
            }
            try {
                await axios({
                    ...buildRequest(config.save, caseId),
                    data: buildPayload(data),
                })
                toast({
                    title: t('save_success_title'),
                    description: t('save_success_description'),
                    variant: 'success',
                })
                return true
            } catch (error) {
                reportError(error, 'error_saving_data')
                return false
            }
        },
    }
}

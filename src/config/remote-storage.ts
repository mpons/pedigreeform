/**
 * Configuration of the optional remote storage (load / save of a pedigree
 * through HTTP calls). Everything is read from the VITE_PEDIGREE_* variables
 * (see `.env`), or from `window.pedigreeFormConfig` (see `runtime-config.ts`).
 * Loading and saving are each enabled only when their URL is set.
 *
 * URLs and header values may contain placeholders:
 *  - `{{caseId}}`           the case id entered on the welcome page
 *  - `{{window.some.path}}` a value the host page sets on `window` at runtime
 *                           (e.g. a token), read at request time
 */

import { runtimeConfig } from '@/config/runtime-config.ts'

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface EndpointConfig {
    url: string
    method: HttpMethod
}

export interface RemoteStorageConfig {
    load?: EndpointConfig
    save?: EndpointConfig
    headers: Record<string, string>
    withCredentials: boolean
    payloadKey?: string
    payloadStringify: boolean
}

const HTTP_METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

const env = import.meta.env

const readString = (value: string | undefined): string | undefined => {
    const trimmed = value?.trim()
    return trimmed ? trimmed : undefined
}

const readBoolean = (value: boolean | string | undefined): boolean =>
    typeof value === 'boolean'
        ? value
        : ['1', 'true', 'yes'].includes((value ?? '').trim().toLowerCase())

const readMethod = (
    name: string,
    value: string | undefined,
    fallback: HttpMethod
): HttpMethod => {
    const method = (readString(value) ?? fallback).toUpperCase() as HttpMethod
    if (!HTTP_METHODS.includes(method)) {
        throw new Error(
            `${name} must be one of ${HTTP_METHODS.join(', ')}, got "${value}"`
        )
    }
    return method
}

const readEndpoint = (
    methodName: string,
    url: string | undefined,
    method: string | undefined,
    fallbackMethod: HttpMethod
): EndpointConfig | undefined => {
    const trimmedUrl = readString(url)
    if (!trimmedUrl) {
        return undefined
    }
    return {
        url: trimmedUrl,
        method: readMethod(methodName, method, fallbackMethod),
    }
}

const readHeaders = (
    value: Record<string, string> | string | undefined
): Record<string, string> => {
    let parsed: unknown = value
    if (typeof value === 'string') {
        const raw = readString(value)
        if (!raw) {
            return {}
        }
        try {
            parsed = JSON.parse(raw)
        } catch {
            throw new Error(
                `VITE_PEDIGREE_API_HEADERS must be a JSON object, got: ${raw}`
            )
        }
    }
    if (parsed === undefined) {
        return {}
    }
    if (
        !parsed ||
        typeof parsed !== 'object' ||
        Array.isArray(parsed) ||
        Object.values(parsed).some((v) => typeof v !== 'string')
    ) {
        throw new Error('Pedigree API headers must be an object of strings')
    }
    return parsed as Record<string, string>
}

// Values set by the host page at runtime win over the build-time variables.
const runtime = runtimeConfig

export const remoteStorageConfig: RemoteStorageConfig = {
    load: readEndpoint(
        'VITE_PEDIGREE_LOAD_METHOD',
        runtime.loadUrl ?? env.VITE_PEDIGREE_LOAD_URL,
        runtime.loadMethod ?? env.VITE_PEDIGREE_LOAD_METHOD,
        'GET'
    ),
    save: readEndpoint(
        'VITE_PEDIGREE_SAVE_METHOD',
        runtime.saveUrl ?? env.VITE_PEDIGREE_SAVE_URL,
        runtime.saveMethod ?? env.VITE_PEDIGREE_SAVE_METHOD,
        'POST'
    ),
    headers: readHeaders(runtime.headers ?? env.VITE_PEDIGREE_API_HEADERS),
    withCredentials: readBoolean(
        runtime.withCredentials ?? env.VITE_PEDIGREE_API_WITH_CREDENTIALS
    ),
    payloadKey: readString(runtime.payloadKey ?? env.VITE_PEDIGREE_PAYLOAD_KEY),
    payloadStringify: readBoolean(
        runtime.payloadStringify ?? env.VITE_PEDIGREE_PAYLOAD_STRINGIFY
    ),
}

const PLACEHOLDER = /\{\{\s*([\w.$]+)\s*\}\}/g

const lookupWindowPath = (path: string): unknown =>
    path
        .split('.')
        .reduce<unknown>(
            (current, key) =>
                current != null
                    ? (current as Record<string, unknown>)[key]
                    : undefined,
            window
        )

/**
 * Replaces the placeholders of `template`. Returns `undefined` when one of
 * them cannot be resolved.
 */
export const resolvePlaceholders = (
    template: string,
    variables: Record<string, string | undefined>,
    encode: (value: string) => string = (value) => value
): string | undefined => {
    let unresolved = false
    const result = template.replace(PLACEHOLDER, (_, name: string) => {
        const value = name.startsWith('window.')
            ? lookupWindowPath(name.slice('window.'.length))
            : variables[name]
        if (value === undefined || value === null) {
            unresolved = true
            return ''
        }
        return encode(String(value))
    })
    return unresolved ? undefined : result
}

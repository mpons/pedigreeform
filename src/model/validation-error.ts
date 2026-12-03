import { PersonInterface } from '@/model/person-interface.ts'
import { t } from 'i18next'

export interface ValidationError {
    error: string
    person: PersonInterface | undefined
}

function isValidationError(value: unknown): value is ValidationError {
    return (
        typeof value === 'object' &&
        value !== null &&
        typeof (value as ValidationError).error === 'string' &&
        (value as ValidationError).error !== ''
    )
}

/**
 * Turns anything that was thrown (ValidationError, Error, string...) into a
 * ValidationError that can be displayed to the user.
 */
export function toValidationError(value: unknown): ValidationError {
    if (isValidationError(value)) {
        return { error: value.error, person: value.person }
    }

    // Programming errors (e.g. "Cannot read properties of undefined") are
    // meaningless to users: they get the generic message instead
    const isProgrammingError =
        value instanceof TypeError ||
        value instanceof ReferenceError ||
        value instanceof RangeError ||
        value instanceof SyntaxError
    if (value instanceof Error && value.message && !isProgrammingError) {
        return { error: value.message, person: undefined }
    }

    if (typeof value === 'string' && value !== '') {
        return { error: value, person: undefined }
    }

    return { error: t('error_generic'), person: undefined }
}

import { PersonInterface } from '@/model/person-interface.ts'
import { useTranslation } from 'react-i18next'

export function useGenderAwareTranslations(): (
    key: string,
    person?: PersonInterface,
    params?: Record<string, string | undefined>
) => string {
    const { t } = useTranslation()
    return (
        key: string,
        person?: PersonInterface,
        params?: Record<string, string | undefined>
    ): string => {
        if (person?.isMe) {
            return t(key + '_me' || key, { ...params })
        }

        if (person?.gender === 'M') {
            return t(key + '_m' || key, { ...params })
        }

        if (person?.gender === 'F') {
            return t(key + '_f' || key, { ...params })
        }

        return t(key)
    }
}

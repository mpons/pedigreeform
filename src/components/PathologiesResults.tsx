import { selectCurrentPerson } from '@/features/tree/tree-slice.ts'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { PathologyInformation } from '@/model/pathology-information.ts'

export function PathologiesResults() {
    const { t } = useTranslation()
    const currentPerson = useSelector(selectCurrentPerson)
    const hasResults = (currentPerson?.pathologies?.pathologies.length || 0) > 0
    const getType = (info: PathologyInformation) => {
        const sign = info.result === 'negative' ? '-' : '+'
        return ['er', 'pr', 'her2'].includes(info.type)
            ? info.type + sign
            : info.type
    }
    return (
        hasResults && (
            <div className={`flex flex-col gap-4 mb-8`}>
                <h3 className={`text-lg`}>{t('pathologies_tests_results')}</h3>
                {currentPerson?.pathologies?.pathologies.map((info, index) => {
                    const badgeColor =
                        info.result === 'positive'
                            ? 'bg-red-100'
                            : 'bg-green-100'
                    return (
                        <div className={`flex items-center gap-3`} key={index}>
                            <span className={`uppercase font-bold`}>
                                {getType(info)}
                            </span>
                            <span className={`rounded-lg ${badgeColor} px-2`}>
                                {info.result === 'positive'
                                    ? t('positive')
                                    : t('negative')}
                            </span>
                        </div>
                    )
                })}
            </div>
        )
    )
}

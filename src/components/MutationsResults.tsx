import { selectCurrentPerson } from '@/features/tree/tree-slice.ts'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'

export function MutationsResults() {
    const { t } = useTranslation()
    const currentPerson = useSelector(selectCurrentPerson)
    const hasResults = (currentPerson?.mutations?.mutations.length || 0) > 0
    return (
        hasResults && (
            <div className={`flex flex-col gap-4 mb-8`}>
                <h3 className={`text-lg`}>{t('mutation_tests_results')}</h3>
                {currentPerson?.mutations?.mutations.map((info, index) => {
                    const badgeColor =
                        info.result === 'positive'
                            ? 'bg-red-100'
                            : 'bg-green-100'
                    return (
                        <div className={`flex items-center gap-3`} key={index}>
                            <span className={`uppercase font-bold`}>
                                {info.gene}
                            </span>
                            <span>
                                {info.testType === 'S'
                                    ? t('mutation_search')
                                    : t('gene_test')}
                                :
                            </span>
                            <span className={`rounded-lg ${badgeColor} px-2`}>
                                {info.result === 'positive'
                                    ? t('mutation_found')
                                    : t('no_mutations_found')}
                            </span>
                        </div>
                    )
                })}
            </div>
        )
    )
}

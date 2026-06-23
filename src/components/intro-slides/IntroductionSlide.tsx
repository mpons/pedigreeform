import { Button } from '@/components/ui/button.tsx'
import { useTranslation } from 'react-i18next'

export function IntroductionSlide({ done }: { done: () => void }) {
    const { t } = useTranslation()
    return (
        <div className={`flex flex-col`}>
            <div className={`flex flex-col items-start justify-start`}>
                <span className="text-4xl font-semibold my-4">
                    {t('welcome_title')}
                </span>
                <div className={`py-12`}>[Form explanation]</div>
            </div>
            <div className={`self-center`}>
                <Button onClick={done}>{t('next')}</Button>
            </div>
        </div>
    )
}

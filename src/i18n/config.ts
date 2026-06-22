import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import enTranslation from './en/translation.json'
import deTranslation from './de/translation.json'

export const defaultNS = 'translation'

i18next
    .use(initReactI18next)
    .use(LanguageDetector)
    .init({
        debug: true,
        fallbackLng: 'de',
        supportedLngs: ['de', 'en'],
        resources: {
            en: {
                translation: enTranslation,
            },
            de: {
                translation: deTranslation,
            },
        },
        defaultNS,
    })

import { runtimeConfig } from '@/config/runtime-config.ts'

export function useAppVersion(): (isVersion: 'patient' | 'doctor') => boolean {
    return (isVersion: 'patient' | 'doctor') => {
        return (
            (runtimeConfig.appVersion ?? import.meta.env.VITE_APP_VERSION) ===
            isVersion
        )
    }
}

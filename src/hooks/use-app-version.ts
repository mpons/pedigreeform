export function useAppVersion(): (
    isVersion: 'patient' | 'doctor'
) => boolean {
    return (isVersion: 'patient' | 'doctor') => {
        return import.meta.env.VITE_APP_VERSION === isVersion
    }
}

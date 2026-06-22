import { ReactNode } from 'react'
import { useAppVersion } from '@/hooks/use-app-version.ts'
import { If } from '@/components/conditional/If.tsx'

export function DoctorOnly({ children }: { children: ReactNode }) {
    const appVersion = useAppVersion()
    const isDoctorApp = appVersion('doctor')
    return <If c={isDoctorApp}>{children}</If>
}

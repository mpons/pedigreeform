import { ReactNode } from 'react'
import { useAppVersion } from '@/hooks/use-app-version.ts'
import { If } from '@/components/conditional/If.tsx'

export function PatientOnly({ children }: { children: ReactNode }) {
    const appVersion = useAppVersion()
    const isPatientApp = appVersion('patient')
    return <If c={isPatientApp}>{children}</If>
}

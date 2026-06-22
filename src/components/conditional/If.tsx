import { ReactNode } from 'react'

export function If({ c, children }: { c: boolean; children: ReactNode }) {
    return c ? <>{children}</> : null
}

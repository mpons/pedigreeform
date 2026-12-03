import { Component, ErrorInfo, ReactNode } from 'react'
import { useDispatch } from 'react-redux'
import { useLocation, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { errorsOccurred } from '@/features/tree/tree-slice.ts'
import Alert from '@/components/Alert.tsx'
import { Button } from '@/components/ui/button.tsx'

interface ErrorBoundaryProps {
    resetKey: string
    onError: (error: unknown) => void
    fallback: ReactNode
    children: ReactNode
}

interface ErrorBoundaryState {
    hasError: boolean
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    state: ErrorBoundaryState = { hasError: false }

    static getDerivedStateFromError(): ErrorBoundaryState {
        return { hasError: true }
    }

    componentDidCatch(error: unknown, info: ErrorInfo) {
        console.error(error, info.componentStack)
        this.props.onError(error)
    }

    componentDidUpdate(previousProps: ErrorBoundaryProps) {
        // Navigating somewhere else gives the page another chance to render
        if (
            this.state.hasError &&
            previousProps.resetKey !== this.props.resetKey
        ) {
            this.setState({ hasError: false })
        }
    }

    render() {
        return this.state.hasError ? this.props.fallback : this.props.children
    }
}

function ErrorFallback() {
    const { t } = useTranslation()
    const navigate = useNavigate()

    return (
        <div className="flex flex-col items-center gap-4 p-8 text-center">
            <p>{t('error_generic')}</p>
            <Button variant="outline" onClick={() => navigate(-1)}>
                {t('back')}
            </Button>
            <Alert />
        </div>
    )
}

/**
 * Catches errors thrown while rendering a page (including in its effects)
 * and reports them through the usual error toast instead of letting the whole
 * app unmount.
 */
export function RouteErrorBoundary({ children }: { children: ReactNode }) {
    const dispatch = useDispatch()
    const location = useLocation()

    return (
        <ErrorBoundary
            resetKey={location.pathname}
            onError={(error) => dispatch(errorsOccurred(error))}
            fallback={<ErrorFallback />}
        >
            {children}
        </ErrorBoundary>
    )
}

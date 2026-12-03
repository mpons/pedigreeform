import './i18n/config'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Welcome from './Welcome.tsx'
import { BrowserRouter, Routes, Route } from 'react-router'
import PersonComponent from '@/PersonComponent.tsx'
import { Provider } from 'react-redux'
import { store } from '@/store/store.ts'
import TreeViewComponent from '@/TreeViewComponent.tsx'
import LoadComponent from '@/LoadComponent.tsx'
import { basePath } from '@/config/runtime-config.ts'
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary.tsx'

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <Provider store={store}>
            <BrowserRouter basename={basePath}>
                <Routes>
                    <Route
                        index
                        element={
                            <RouteErrorBoundary>
                                <Welcome />
                            </RouteErrorBoundary>
                        }
                    />
                    <Route
                        path={`/:fullIdParam/load`}
                        element={
                            <RouteErrorBoundary>
                                <LoadComponent />
                            </RouteErrorBoundary>
                        }
                    ></Route>
                    <Route
                        path={`/:fullId/person/:id?`}
                        element={
                            <RouteErrorBoundary>
                                <PersonComponent />
                            </RouteErrorBoundary>
                        }
                    ></Route>
                    <Route
                        path={`/:fullId/view`}
                        element={
                            <RouteErrorBoundary>
                                <TreeViewComponent />
                            </RouteErrorBoundary>
                        }
                    ></Route>
                </Routes>
            </BrowserRouter>
        </Provider>
    </StrictMode>
)

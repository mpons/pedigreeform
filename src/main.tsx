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

const base =
    import.meta.env.VITE_APP_VERSION === 'patient' ? '/form' : '/form-doctor'

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <Provider store={store}>
            <BrowserRouter basename={base}>
                <Routes>
                    <Route index element={<Welcome />} />
                    <Route
                        path={`/:fullId/person/:id?`}
                        element={<PersonComponent />}
                    ></Route>
                    <Route
                        path={`/:fullId/view`}
                        element={<TreeViewComponent />}
                    ></Route>
                </Routes>
            </BrowserRouter>
        </Provider>
    </StrictMode>
)

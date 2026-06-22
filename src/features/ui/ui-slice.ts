import { createSlice } from '@reduxjs/toolkit'

export interface UiState {
    isFullView: boolean
    isPersonEditMode: boolean
}

const initialState: UiState = {
    isFullView: false,
    isPersonEditMode: false,
}

export const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        fullViewToggled: (state) => {
            state.isFullView = !state.isFullView
        },
        personEditModeToggled: (state) => {
            state.isPersonEditMode = !state.isPersonEditMode
        },
    },
})

export const { fullViewToggled, personEditModeToggled } = uiSlice.actions

export default uiSlice.reducer

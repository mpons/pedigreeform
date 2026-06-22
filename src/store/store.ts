import { configureStore } from '@reduxjs/toolkit'
import treeReducer from '../features/tree/tree-slice'
import uiReducer from '../features/ui/ui-slice'

export const store = configureStore({
    reducer: {
        tree: treeReducer,
        ui: uiReducer,
    },
})

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch

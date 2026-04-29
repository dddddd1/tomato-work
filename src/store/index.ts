// Copyright 2018-present the xiejiahe. All rights reserved. MIT license.
import { combineReducers, configureStore } from '@reduxjs/toolkit'
import userReducer from './userSlice'
import systemReducer from './systemSlice'
import companyReducer from './companySlice'
import audioReducer from './audioSlice'
import focusReducer from './focusSlice'
import passwordReducer from './passwordSlice'
import { authMiddleware } from '@/store/middlewares'

const rootReducer = combineReducers({
  user: userReducer,
  system: systemReducer,
  company: companyReducer,
  audio: audioReducer,
  focus: focusReducer,
  password: passwordReducer,
})

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(authMiddleware),
})

export default store

export type IStore = typeof store
export type RootState = ReturnType<typeof rootReducer>
export type AppDispatch = typeof store.dispatch
export type GetState = () => RootState

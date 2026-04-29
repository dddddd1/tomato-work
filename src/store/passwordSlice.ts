import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { LOCAL_STORAGE } from '@/constants'
import md5 from 'blueimp-md5'
import type { AppDispatch, GetState } from '.'

export interface PasswordState {
  isPasswordSet: boolean
  isVerified: boolean
  passwordHash: string | null
}

const STORAGE_KEY = LOCAL_STORAGE.PASSWORD_LOCK

function loadFromStorage(): PasswordState {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (data) {
      const parsed = JSON.parse(data)
      return {
        isPasswordSet: !!parsed.passwordHash,
        isVerified: false,
        passwordHash: parsed.passwordHash || null,
      }
    }
  } catch (e) {
    console.error('Failed to load password lock from storage', e)
  }
  return {
    isPasswordSet: false,
    isVerified: false,
    passwordHash: null,
  }
}

function saveToStorage(state: Omit<PasswordState, 'isVerified'>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      passwordHash: state.passwordHash,
    }))
  } catch (e) {
    console.error('Failed to save password lock to storage', e)
  }
}

const initialState: PasswordState = loadFromStorage()

export const passwordSlice = createSlice({
  name: 'password',
  initialState,
  reducers: {
    SET_PASSWORD: (state, action: PayloadAction<string>) => {
      const hash = md5(action.payload)
      state.passwordHash = hash
      state.isPasswordSet = true
      state.isVerified = true
      saveToStorage({
        isPasswordSet: true,
        passwordHash: hash,
      })
    },
    VERIFY_PASSWORD: (state, action: PayloadAction<boolean>) => {
      state.isVerified = action.payload
    },
    RESET_PASSWORD: (state) => {
      state.passwordHash = null
      state.isPasswordSet = false
      state.isVerified = false
      localStorage.removeItem(STORAGE_KEY)
    },
    LOGOUT_PASSWORD: (state) => {
      state.isVerified = false
    },
  },
})

export const {
  SET_PASSWORD,
  VERIFY_PASSWORD,
  RESET_PASSWORD,
  LOGOUT_PASSWORD,
} = passwordSlice.actions

export const verifyPassword =
  (password: string) =>
  (dispatch: AppDispatch, getState: GetState): boolean => {
    const { password: passwordState } = getState()
    if (!passwordState.isPasswordSet || !passwordState.passwordHash) {
      return false
    }
    const hash = md5(password)
    const isValid = hash === passwordState.passwordHash
    if (isValid) {
      dispatch(VERIFY_PASSWORD(true))
    }
    return isValid
  }

export const setPassword =
  (password: string) =>
  (dispatch: AppDispatch) => {
    dispatch(SET_PASSWORD(password))
  }

export const resetPassword =
  () =>
  (dispatch: AppDispatch) => {
    dispatch(RESET_PASSWORD())
  }

export const logoutPassword =
  () =>
  (dispatch: AppDispatch) => {
    dispatch(LOGOUT_PASSWORD())
  }

export default passwordSlice.reducer

import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { AppDispatch } from '.'

export enum AudioType {
  RAIN = 'rain',
  WHITE_NOISE = 'white_noise',
  CAFE = 'cafe',
}

export interface AudioState {
  enabled: boolean
  currentAudio: AudioType | null
  volume: number
  isPlaying: boolean
}

const initialState: AudioState = {
  enabled: false,
  currentAudio: null,
  volume: 0.5,
  isPlaying: false,
}

export const audioSlice = createSlice({
  name: 'audio',
  initialState,
  reducers: {
    SET_ENABLED: (state, action: PayloadAction<boolean>) => {
      state.enabled = action.payload
    },
    SET_CURRENT_AUDIO: (state, action: PayloadAction<AudioType | null>) => {
      state.currentAudio = action.payload
    },
    SET_VOLUME: (state, action: PayloadAction<number>) => {
      state.volume = action.payload
    },
    SET_IS_PLAYING: (state, action: PayloadAction<boolean>) => {
      state.isPlaying = action.payload
    },
  },
})

export const { SET_ENABLED, SET_CURRENT_AUDIO, SET_VOLUME, SET_IS_PLAYING } =
  audioSlice.actions

export const playAudio =
  (audioType: AudioType) => (dispatch: AppDispatch) => {
    dispatch(SET_CURRENT_AUDIO(audioType))
    dispatch(SET_IS_PLAYING(true))
    dispatch(SET_ENABLED(true))
  }

export const stopAudio = () => (dispatch: AppDispatch) => {
  dispatch(SET_IS_PLAYING(false))
}

export const toggleAudio =
  () => (dispatch: AppDispatch, getState: () => { audio: AudioState }) => {
    const { audio } = getState()
    dispatch(SET_IS_PLAYING(!audio.isPlaying))
  }

export default audioSlice.reducer

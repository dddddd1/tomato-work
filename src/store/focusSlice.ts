import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { AppDispatch, GetState } from '.'
import dayjs from 'dayjs'

export interface FocusRecord {
  id: string
  taskId: string
  taskContent: string
  date: string
  startTime: number
  endTime?: number
  duration: number
  completed: boolean
}

export interface DailyStats {
  date: string
  totalFocusMinutes: number
  completedTasks: number
  checkIns: number
}

export interface FocusState {
  records: FocusRecord[]
  dailyStats: DailyStats[]
  currentFocus: FocusRecord | null
  isTimerRunning: boolean
  timerDuration: number
  isFocusModeActive: boolean
  doNotDisturb: boolean
  focusModeBeforeState: {
    sidebarCollapsed: boolean
  } | null
}

const STORAGE_KEY = 'tomato_work_focus_stats'
const FOCUS_MODE_KEY = 'tomato_work_focus_mode'

function loadFromStorage(): FocusState {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    const focusModeData = localStorage.getItem(FOCUS_MODE_KEY)
    let focusModeState = {
      isFocusModeActive: false,
      doNotDisturb: false,
      focusModeBeforeState: null,
    }

    if (focusModeData) {
      try {
        focusModeState = JSON.parse(focusModeData)
      } catch (e) {
        console.error('Failed to parse focus mode data', e)
      }
    }

    if (data) {
      const parsed = JSON.parse(data)
      return {
        ...parsed,
        ...focusModeState,
      }
    }
  } catch (e) {
    console.error('Failed to load focus stats from storage', e)
  }
  return {
    records: [],
    dailyStats: [],
    currentFocus: null,
    isTimerRunning: false,
    timerDuration: 25 * 60,
    isFocusModeActive: false,
    doNotDisturb: false,
    focusModeBeforeState: null,
  }
}

function saveToStorage(state: FocusState) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        records: state.records,
        dailyStats: state.dailyStats,
        currentFocus: state.currentFocus,
        isTimerRunning: state.isTimerRunning,
        timerDuration: state.timerDuration,
      }),
    )
    localStorage.setItem(
      FOCUS_MODE_KEY,
      JSON.stringify({
        isFocusModeActive: state.isFocusModeActive,
        doNotDisturb: state.doNotDisturb,
        focusModeBeforeState: state.focusModeBeforeState,
      }),
    )
  } catch (e) {
    console.error('Failed to save focus stats to storage', e)
  }
}

const initialState: FocusState = loadFromStorage()

export const focusSlice = createSlice({
  name: 'focus',
  initialState,
  reducers: {
    START_FOCUS: (state, action: PayloadAction<{ taskId: string; taskContent: string }>) => {
      const now = Date.now()
      const today = dayjs().format('YYYY-MM-DD')
      const newRecord: FocusRecord = {
        id: `focus_${now}`,
        taskId: action.payload.taskId,
        taskContent: action.payload.taskContent,
        date: today,
        startTime: now,
        duration: 0,
        completed: false,
      }
      state.currentFocus = newRecord
      state.isTimerRunning = true
      saveToStorage(state)
    },
    PAUSE_FOCUS: (state) => {
      if (state.currentFocus && state.isTimerRunning) {
        const now = Date.now()
        const duration = Math.floor((now - state.currentFocus.startTime) / 1000)
        state.currentFocus.duration += duration
        state.currentFocus.startTime = now
        state.isTimerRunning = false
        saveToStorage(state)
      }
    },
    RESUME_FOCUS: (state) => {
      if (state.currentFocus && !state.isTimerRunning) {
        state.currentFocus.startTime = Date.now()
        state.isTimerRunning = true
        saveToStorage(state)
      }
    },
    COMPLETE_FOCUS: (state) => {
      if (state.currentFocus) {
        const now = Date.now()
        const duration = Math.floor((now - state.currentFocus.startTime) / 1000)
        state.currentFocus.duration += duration
        state.currentFocus.endTime = now
        state.currentFocus.completed = true

        state.records.push({ ...state.currentFocus })

        const today = state.currentFocus.date
        let dailyStat = state.dailyStats.find((s) => s.date === today)
        if (!dailyStat) {
          dailyStat = {
            date: today,
            totalFocusMinutes: 0,
            completedTasks: 0,
            checkIns: 0,
          }
          state.dailyStats.push(dailyStat)
        }
        dailyStat.totalFocusMinutes += Math.ceil(state.currentFocus.duration / 60)
        dailyStat.completedTasks += 1
        if (dailyStat.checkIns === 0) {
          dailyStat.checkIns = 1
        }

        state.currentFocus = null
        state.isTimerRunning = false

        if (state.isFocusModeActive) {
          state.isFocusModeActive = false
          state.focusModeBeforeState = null
        }

        saveToStorage(state)
      }
    },
    CANCEL_FOCUS: (state) => {
      state.currentFocus = null
      state.isTimerRunning = false
      saveToStorage(state)
    },
    SET_TIMER_DURATION: (state, action: PayloadAction<number>) => {
      state.timerDuration = action.payload
      saveToStorage(state)
    },
    TOGGLE_FOCUS_MODE: (state) => {
      state.isFocusModeActive = !state.isFocusModeActive
      if (state.isFocusModeActive) {
        state.focusModeBeforeState = {
          sidebarCollapsed: true,
        }
      } else {
        state.focusModeBeforeState = null
      }
      saveToStorage(state)
    },
    SET_FOCUS_MODE: (state, action: PayloadAction<boolean>) => {
      state.isFocusModeActive = action.payload
      if (action.payload) {
        state.focusModeBeforeState = {
          sidebarCollapsed: true,
        }
      } else {
        state.focusModeBeforeState = null
      }
      saveToStorage(state)
    },
    TOGGLE_DO_NOT_DISTURB: (state) => {
      state.doNotDisturb = !state.doNotDisturb
      saveToStorage(state)
    },
    SET_DO_NOT_DISTURB: (state, action: PayloadAction<boolean>) => {
      state.doNotDisturb = action.payload
      saveToStorage(state)
    },
  },
})

export const {
  START_FOCUS,
  PAUSE_FOCUS,
  RESUME_FOCUS,
  COMPLETE_FOCUS,
  CANCEL_FOCUS,
  SET_TIMER_DURATION,
  TOGGLE_FOCUS_MODE,
  SET_FOCUS_MODE,
  TOGGLE_DO_NOT_DISTURB,
  SET_DO_NOT_DISTURB,
} = focusSlice.actions

export const getMonthlySummary =
  (year: number, month: number) =>
  (_dispatch: AppDispatch, getState: GetState) => {
    const { focus } = getState()
    const monthStart = dayjs(`${year}-${month}-01`).format('YYYY-MM-DD')
    const monthEnd = dayjs(`${year}-${month}-01`).endOf('month').format('YYYY-MM-DD')

    const monthStats = focus.dailyStats.filter((s) => s.date >= monthStart && s.date <= monthEnd)

    const totalMinutes = monthStats.reduce((sum, s) => sum + s.totalFocusMinutes, 0)
    const totalTasks = monthStats.reduce((sum, s) => sum + s.completedTasks, 0)
    const totalCheckIns = monthStats.reduce((sum, s) => sum + (s.checkIns > 0 ? 1 : 0), 0)

    const avgMinutesPerDay = totalCheckIns > 0 ? Math.round(totalMinutes / totalCheckIns) : 0

    return {
      totalMinutes,
      totalTasks,
      totalCheckIns,
      avgMinutesPerDay,
      dailyStats: monthStats,
    }
  }

export default focusSlice.reducer

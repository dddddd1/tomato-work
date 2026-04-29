/**
 * 主页入口
 */
import React, { useState, useEffect } from 'react'
import './style.scss'
import Sidebar from '@/components/sidebar'
import Header from '@/components/header'
import { Layout } from 'antd'
import { LOCAL_STORAGE } from '@/constants'
import { Outlet } from 'react-router'
import { isMobile } from '@/utils/index'
import { useAppSelector, useAppDispatch } from '@/hooks'
import { SET_FOCUS_MODE } from '@/store/focusSlice'
import FocusModeView from '@/components/focus-mode-view'

const { Content } = Layout
const { SIDEBAR_COLLAPSED } = LOCAL_STORAGE

export interface HomeMainState {
  collapsed?: boolean
  setCollapsed?: () => void
}

function defaultCollapsed() {
  const local = localStorage.getItem(SIDEBAR_COLLAPSED)
  if (local) {
    return Number(localStorage.getItem(SIDEBAR_COLLAPSED)) === 0
  }
  if (isMobile()) {
    return true
  }
  return false
}

const HomeMainPage: React.FC = function () {
  const [collapsed, setCollapsed] = useState(defaultCollapsed())
  const dispatch = useAppDispatch()
  const { isFocusModeActive, currentFocus, isTimerRunning, timerDuration } = useAppSelector(
    (state) => state.focus,
  )

  function handleToggleCollapsed() {
    setCollapsed(!collapsed)
    localStorage.setItem(SIDEBAR_COLLAPSED, Number(collapsed) + '')
  }

  useEffect(() => {
    if (isFocusModeActive) {
      setCollapsed(true)
    }
  }, [isFocusModeActive])

  if (isFocusModeActive && currentFocus) {
    return (
      <FocusModeView
        taskId={currentFocus.taskId}
        taskContent={currentFocus.taskContent}
        isTimerRunning={isTimerRunning}
        timerDuration={timerDuration}
        currentFocus={currentFocus}
        onExitFocusMode={() => {
          dispatch(SET_FOCUS_MODE(false))
        }}
      />
    )
  }

  return (
    <section className="home-main">
      <Layout>
        <Sidebar {...{ collapsed }} />
        <Layout className="home-layout">
          <Header {...{ collapsed, setCollapsed: handleToggleCollapsed }} />
          <Content id="container">
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </section>
  )
}

export default HomeMainPage

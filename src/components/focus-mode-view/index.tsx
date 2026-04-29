import React, { useState, useEffect, useRef } from 'react'
import './style.scss'
import { Button, Progress, Tag, Modal } from 'antd'
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  LogoutOutlined,
} from '@ant-design/icons'
import { useAppDispatch } from '@/hooks'
import {
  PAUSE_FOCUS,
  RESUME_FOCUS,
  COMPLETE_FOCUS,
  CANCEL_FOCUS,
  SET_TIMER_DURATION,
  SET_FOCUS_MODE,
  FocusRecord,
} from '@/store/focusSlice'

export interface FocusModeViewProps {
  taskId: string
  taskContent: string
  isTimerRunning: boolean
  timerDuration: number
  currentFocus: FocusRecord
  onExitFocusMode: () => void
}

const FocusModeView: React.FC<FocusModeViewProps> = ({
  taskId,
  taskContent,
  isTimerRunning,
  timerDuration,
  currentFocus,
  onExitFocusMode,
}) => {
  const dispatch = useAppDispatch()
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [displayTime, setDisplayTime] = useState('')
  const [showExitConfirm, setShowExitConfirm] = useState(false)
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    let seconds = currentFocus.duration
    if (isTimerRunning && currentFocus.startTime) {
      seconds += Math.floor((Date.now() - currentFocus.startTime) / 1000)
    }
    setElapsedSeconds(seconds)
  }, [currentFocus, isTimerRunning])

  useEffect(() => {
    if (isTimerRunning) {
      intervalRef.current = setInterval(() => {
        setElapsedSeconds((prev) => {
          const newSeconds = prev + 1
          if (newSeconds >= timerDuration) {
            handleComplete()
          }
          return newSeconds
        })
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isTimerRunning, timerDuration])

  useEffect(() => {
    const remaining = Math.max(0, timerDuration - elapsedSeconds)
    const minutes = Math.floor(remaining / 60)
    const seconds = remaining % 60
    setDisplayTime(
      `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`,
    )
  }, [elapsedSeconds, timerDuration])

  const progress = (elapsedSeconds / timerDuration) * 100

  const handlePause = () => {
    dispatch(PAUSE_FOCUS())
  }

  const handleResume = () => {
    dispatch(RESUME_FOCUS())
  }

  const handleComplete = () => {
    dispatch(COMPLETE_FOCUS())
    setElapsedSeconds(0)
  }

  const handleCancel = () => {
    dispatch(CANCEL_FOCUS())
    dispatch(SET_FOCUS_MODE(false))
    setElapsedSeconds(0)
  }

  const handleExitConfirm = () => {
    setShowExitConfirm(true)
  }

  const handleExit = () => {
    dispatch(SET_FOCUS_MODE(false))
    setShowExitConfirm(false)
  }

  return (
    <div className="focus-mode-view">
      <div className="focus-mode-header">
        <div className="header-left">
          <ClockCircleOutlined className="text-2xl text-blue-500" />
          <span className="ml-2 text-lg font-semibold">专注模式</span>
        </div>
        <Button
          type="text"
          icon={<LogoutOutlined />}
          onClick={handleExitConfirm}
          className="exit-button"
        >
          退出专注
        </Button>
      </div>

      <div className="focus-mode-content">
        <div className="task-info">
          <Tag color={isTimerRunning ? '#52c41a' : '#faad14'} className="mb-4">
            {isTimerRunning ? '专注中' : '已暂停'}
          </Tag>
          <h2 className="task-title">{taskContent || '当前任务'}</h2>
        </div>

        <div className="timer-display">
          <span className="timer-text">{displayTime}</span>
        </div>

        <div className="timer-progress">
          <Progress
            percent={Math.min(100, progress)}
            showInfo={false}
            strokeColor={{
              '0%': '#108ee9',
              '100%': '#87d068',
            }}
            strokeWidth={8}
          />
        </div>

        <div className="timer-actions">
          {isTimerRunning ? (
            <Button
              size="large"
              icon={<PauseCircleOutlined />}
              onClick={handlePause}
              className="action-button"
            >
              暂停
            </Button>
          ) : (
            <Button
              type="primary"
              size="large"
              icon={<PlayCircleOutlined />}
              onClick={handleResume}
              className="action-button"
            >
              继续专注
            </Button>
          )}

          <Button
            type="primary"
            size="large"
            icon={<CheckCircleOutlined />}
            onClick={handleComplete}
            className="action-button complete-button"
          >
            完成专注
          </Button>

          <Button
            danger
            size="large"
            icon={<CloseCircleOutlined />}
            onClick={handleCancel}
            className="action-button"
          >
            取消
          </Button>
        </div>

        <div className="focus-tips">
          <p className="text-gray-500 text-sm">
            💡 专注模式已启用，请勿打扰。保持专注，高效工作！
          </p>
        </div>
      </div>

      <Modal
        title="确认退出专注模式"
        open={showExitConfirm}
        onOk={handleExit}
        onCancel={() => setShowExitConfirm(false)}
        okText="确认退出"
        cancelText="继续专注"
        okButtonProps={{ danger: true }}
      >
        <div className="exit-warning">
          <p className="text-gray-600 mb-4">
            退出专注模式将返回正常界面，但计时器会继续运行。
          </p>
          <p className="text-gray-500 text-sm">
            提示：您也可以点击"取消"按钮来结束本次专注。
          </p>
        </div>
      </Modal>
    </div>
  )
}

export default FocusModeView

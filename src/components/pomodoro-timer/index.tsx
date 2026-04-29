import React, { useEffect, useState, useRef } from 'react'
import { useAppSelector, useAppDispatch } from '@/hooks'
import {
  START_FOCUS,
  PAUSE_FOCUS,
  RESUME_FOCUS,
  COMPLETE_FOCUS,
  CANCEL_FOCUS,
  SET_TIMER_DURATION,
  SET_FOCUS_MODE,
  TOGGLE_FOCUS_MODE,
  TOGGLE_DO_NOT_DISTURB,
} from '@/store/focusSlice'
import { Button, Progress, Popconfirm, Select, Tag, Card, Switch, message } from 'antd'
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  BellOutlined,
  BellFilled,
} from '@ant-design/icons'
import './style.scss'

const { Option } = Select

interface PomodoroTimerProps {
  taskId: string
  taskContent: string
  isActive: boolean
  onComplete?: () => void
}

const PomodoroTimer: React.FC<PomodoroTimerProps> = ({
  taskId,
  taskContent,
  isActive,
  onComplete,
}) => {
  const { currentFocus, isTimerRunning, timerDuration, isFocusModeActive, doNotDisturb } =
    useAppSelector((state) => state.focus)
  const dispatch = useAppDispatch()
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [displayTime, setDisplayTime] = useState('')
  const intervalRef = useRef<number | null>(null)

  const isCurrentTask = currentFocus?.taskId === taskId

  useEffect(() => {
    if (isCurrentTask) {
      let seconds = currentFocus.duration
      if (isTimerRunning && currentFocus.startTime) {
        seconds += Math.floor((Date.now() - currentFocus.startTime) / 1000)
      }
      setElapsedSeconds(seconds)
    }
  }, [currentFocus, isTimerRunning, isCurrentTask])

  useEffect(() => {
    if (isTimerRunning && isCurrentTask) {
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
  }, [isTimerRunning, isCurrentTask, timerDuration])

  useEffect(() => {
    const remaining = Math.max(0, timerDuration - elapsedSeconds)
    const minutes = Math.floor(remaining / 60)
    const seconds = remaining % 60
    setDisplayTime(
      `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`,
    )
  }, [elapsedSeconds, timerDuration])

  const progress = (elapsedSeconds / timerDuration) * 100

  const handleStart = () => {
    dispatch(START_FOCUS({ taskId, taskContent }))
    setElapsedSeconds(0)
  }

  const handlePause = () => {
    dispatch(PAUSE_FOCUS())
  }

  const handleResume = () => {
    dispatch(RESUME_FOCUS())
  }

  const handleComplete = () => {
    dispatch(COMPLETE_FOCUS())
    setElapsedSeconds(0)
    onComplete?.()
  }

  const handleCancel = () => {
    dispatch(CANCEL_FOCUS())
    setElapsedSeconds(0)
  }

  const handleDurationChange = (value: number) => {
    dispatch(SET_TIMER_DURATION(value * 60))
  }

  const handleToggleFocusMode = () => {
    if (!isCurrentTask) {
      message.warning('请先开始专注')
      return
    }
    dispatch(TOGGLE_FOCUS_MODE())
    message.success(isFocusModeActive ? '已退出专注模式' : '已进入专注模式')
  }

  const handleToggleDoNotDisturb = () => {
    dispatch(TOGGLE_DO_NOT_DISTURB())
    message.success(doNotDisturb ? '已关闭勿扰模式' : '已开启勿扰模式')
  }

  if (!isActive && !isCurrentTask) {
    return null
  }

  return (
    <Card className="pomodoro-timer" size="small">
      <div className="timer-header flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <ClockCircleOutlined className="text-blue-500" />
          <span className="font-semibold">番茄计时器</span>
          {!isCurrentTask && (
            <Select
              value={timerDuration / 60}
              onChange={handleDurationChange}
              size="small"
              style={{ width: 80 }}
            >
              <Option value={15}>15分钟</Option>
              <Option value={25}>25分钟</Option>
              <Option value={45}>45分钟</Option>
              <Option value={60}>60分钟</Option>
            </Select>
          )}
        </div>
        <div className="flex items-center gap-2">
          {isCurrentTask && (
            <>
              <Button
                type="text"
                size="small"
                icon={doNotDisturb ? <BellFilled /> : <BellOutlined />}
                onClick={handleToggleDoNotDisturb}
                title={doNotDisturb ? '关闭勿扰模式' : '开启勿扰模式'}
                className={doNotDisturb ? 'text-orange-500' : 'text-gray-500'}
              />
              <Button
                type="text"
                size="small"
                icon={isFocusModeActive ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
                onClick={handleToggleFocusMode}
                title={isFocusModeActive ? '退出专注模式' : '进入专注模式'}
                className={isFocusModeActive ? 'text-blue-500' : 'text-gray-500'}
              />
            </>
          )}
          {isCurrentTask && (
            <Tag color={isTimerRunning ? '#52c41a' : '#faad14'}>
              {isTimerRunning ? '专注中' : '已暂停'}
            </Tag>
          )}
        </div>
      </div>

      {isCurrentTask && (
        <div className="timer-settings flex justify-between items-center mb-3 px-2">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <BellOutlined className={doNotDisturb ? 'text-orange-500' : ''} />
              勿扰模式
            </span>
            <Switch
              size="small"
              checked={doNotDisturb}
              onChange={handleToggleDoNotDisturb}
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <FullscreenOutlined className={isFocusModeActive ? 'text-blue-500' : ''} />
              专注模式
            </span>
            <Switch
              size="small"
              checked={isFocusModeActive}
              onChange={handleToggleFocusMode}
            />
          </div>
        </div>
      )}

      <div className="timer-display text-center mb-3">
        <span className="text-3xl font-mono font-bold text-blue-500">
          {displayTime}
        </span>
      </div>

      <Progress
        percent={Math.min(100, progress)}
        showInfo={false}
        strokeColor={{
          '0%': '#108ee9',
          '100%': '#87d068',
        }}
        className="mb-3"
      />

      <div className="timer-actions flex justify-center gap-2">
        {!isCurrentTask ? (
          <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleStart}>
            开始专注
          </Button>
        ) : (
          <>
            {isTimerRunning ? (
              <Button icon={<PauseCircleOutlined />} onClick={handlePause}>
                暂停
              </Button>
            ) : (
              <Button icon={<PlayCircleOutlined />} onClick={handleResume}>
                继续
              </Button>
            )}
            <Popconfirm
              title="确定要完成本次专注吗？"
              onConfirm={handleComplete}
              okText="确定"
              cancelText="取消"
            >
              <Button type="primary" icon={<CheckCircleOutlined />}>
                完成
              </Button>
            </Popconfirm>
            <Popconfirm
              title="确定要取消本次专注吗？"
              onConfirm={handleCancel}
              okText="确定"
              cancelText="取消"
            >
              <Button danger icon={<CloseCircleOutlined />}>
                取消
              </Button>
            </Popconfirm>
          </>
        )}
      </div>
    </Card>
  )
}

export default React.memo(PomodoroTimer)
